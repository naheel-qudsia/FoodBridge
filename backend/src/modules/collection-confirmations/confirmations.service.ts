
import { withTransaction } from "../../config/database";
import { ApiError } from "../../utils/api-error";

import { businessesRepository } from "../businesses/businesses.repository";
import { receivingOrganizationsRepository } from "../receiving-organizations/receiving-organizations.repository";
import { quantityTransactionsRepository } from "../quantity-transactions/transactions.repository";

import { collectionConfirmationsRepository } from "./confirmations.repository";

import type {
  CollectionConfirmationResult,
  CollectionConfirmationType,
} from "./confirmations.types";

interface ConfirmCollectionInput {
  userId: number;
  requestId: number;
  note?: string | null;
}

export const collectionConfirmationsService = {
  // Business confirms that the food was handed over.
  async confirmBusinessHandover(
    input: ConfirmCollectionInput
  ): Promise<CollectionConfirmationResult> {
    const business = await businessesRepository.findByUserId(
      input.userId
    );

    if (!business) {
      throw new ApiError(404, "Business profile not found.");
    }

    return this.confirmCollection({
      ...input,
      confirmationType: "business_handover",
      profileId: business.business_id,
    });
  },

  // Receiving Organization confirms that the food was received.
  async confirmRecipientReceipt(
    input: ConfirmCollectionInput
  ): Promise<CollectionConfirmationResult> {
    const organization =
      await receivingOrganizationsRepository.findByUserId(
        input.userId
      );

    if (!organization) {
      throw new ApiError(
        404,
        "Receiving Organization profile not found."
      );
    }

    return this.confirmCollection({
      ...input,
      confirmationType: "recipient_receipt",
      profileId: organization.receiving_organization_id,
    });
  },

  // Shared confirmation workflow.
  async confirmCollection(input: {
    userId: number;
    requestId: number;
    note?: string | null;
    confirmationType: CollectionConfirmationType;
    profileId: number;
  }): Promise<CollectionConfirmationResult> {
    return withTransaction(async (client) => {
      // Lock the request and listing and verify ownership.
      const request =
        input.confirmationType === "business_handover"
          ? await quantityTransactionsRepository.lockRequestForBusiness(
              client,
              input.requestId,
              input.profileId
            )
          : await quantityTransactionsRepository.lockRequestForOrganization(
              client,
              input.requestId,
              input.profileId
            );

      if (!request) {
        throw new ApiError(
          404,
          "Donation request not found or you do not have permission to confirm it."
        );
      }

      if (request.request_status !== "approved") {
        throw new ApiError(
          409,
          "Only approved donation requests can be confirmed."
        );
      }

      // Prevent the same party from confirming twice.
      const existingConfirmation =
        await collectionConfirmationsRepository.findByRequestAndType(
          client,
          input.requestId,
          input.confirmationType
        );

      if (existingConfirmation) {
        throw new ApiError(
          409,
          "This confirmation has already been submitted."
        );
      }

      // Save this party's confirmation.
      await collectionConfirmationsRepository.create(client, {
        requestId: input.requestId,
        confirmationType: input.confirmationType,
        confirmedByUserId: input.userId,
        note: input.note ?? null,
      });

      // Check whether both parties have confirmed.
      const confirmations =
        await collectionConfirmationsRepository.listByRequestId(
          client,
          input.requestId
        );

      const businessHandoverConfirmed = confirmations.some(
        (confirmation) =>
          confirmation.confirmation_type === "business_handover"
      );

      const recipientReceiptConfirmed = confirmations.some(
        (confirmation) =>
          confirmation.confirmation_type === "recipient_receipt"
      );

      const bothConfirmed =
        businessHandoverConfirmed && recipientReceiptConfirmed;

      // Wait for the other party if only one has confirmed.
      if (!bothConfirmed) {
        return {
          requestId: input.requestId,
          requestStatus: "approved",
          businessHandoverConfirmed,
          recipientReceiptConfirmed,
          collectionCompleted: false,
        };
      }

      // Make sure the request has a reservation.
      const reservation =
        await quantityTransactionsRepository.findByRequestAndType(
          client,
          input.requestId,
          "reservation"
        );

      if (!reservation) {
        throw new ApiError(
          409,
          "Cannot complete collection because no quantity reservation was found."
        );
      }

      // Prevent collection if the reservation was released
      // or a collection transaction already exists.
      const release =
        await quantityTransactionsRepository.findByRequestAndType(
          client,
          input.requestId,
          "release"
        );

      const existingCollection =
        await quantityTransactionsRepository.findByRequestAndType(
          client,
          input.requestId,
          "collection"
        );

      if (release || existingCollection) {
        throw new ApiError(
          409,
          "This reservation has already been released or collected."
        );
      }

      const quantity = Number(request.requested_quantity);

      if (!Number.isFinite(quantity) || quantity <= 0) {
        throw new ApiError(
          409,
          "The requested quantity is invalid."
        );
      }

      // Move the quantity from reserved to collected.
      await quantityTransactionsRepository.collectListingQuantity(
        client,
        request.listing_id,
        quantity
      );

      // Record the collection transaction.
      await quantityTransactionsRepository.createTransaction(
        client,
        {
          listingId: request.listing_id,
          requestId: input.requestId,
          transactionType: "collection",
          quantity,
          performedByUserId: input.userId,
          notes: "Collection completed after both parties confirmed.",
        }
      );

      // Mark the request as collected.
      await quantityTransactionsRepository.markRequestCollected(
        client,
        input.requestId,
        request.business_id
      );

      return {
        requestId: input.requestId,
        requestStatus: "collected",
        businessHandoverConfirmed: true,
        recipientReceiptConfirmed: true,
        collectionCompleted: true,
      };
    });
  },
};
