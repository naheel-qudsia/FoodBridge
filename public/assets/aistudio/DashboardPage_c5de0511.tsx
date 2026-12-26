
import { useEffect, useState } from "react";
import { apiRequest, setAccessToken } from "../api/client";
import type { CurrentUser, FoodListing } from "../types";

interface Props {
  user: CurrentUser;
  onLogout: () => void;
}

interface AdminAccount {
  user_id: number;
  full_name: string;
  email: string;
  role: string;
  account_status: string;
  created_at: string;
  business_name?: string | null;
  organization_name?: string | null;
}

export default function DashboardPage({ user, onLogout }: Props) {
  const [listings, setListings] = useState<FoodListing[]>([]);
  const [error, setError] = useState("");
  const [active, setActive] = useState("Overview");

  // Admin accounts state
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [accountsError, setAccountsError] = useState("");
  const [accountsLoading, setAccountsLoading] = useState(false);

  const isAdmin = user.role === "admin";

  const roleLabel = isAdmin
    ? "Administrator"
    : user.role === "business"
      ? "Business"
      : "Receiving organization";

  // Load available food listings
  useEffect(() => {
    apiRequest<{ data: FoodListing[] }>("/listings")
      .then((response) => setListings(response.data))
      .catch((error) =>
        setError(
          error instanceof Error
            ? error.message
            : "Could not load listings"
        )
      );
  }, []);

  // Load accounts when Admin opens the Accounts section
  useEffect(() => {
    if (active !== "Accounts" || !isAdmin) return;

    async function loadAccounts() {
      try {
        setAccountsLoading(true);
        setAccountsError("");

        const response = await apiRequest<{ data: AdminAccount[] }>(
          "/admin/accounts"
        );

        setAccounts(response.data);
      } catch (error) {
        setAccountsError(
          error instanceof Error
            ? error.message
            : "Could not load accounts"
        );
      } finally {
        setAccountsLoading(false);
      }
    }

    loadAccounts();
  }, [active, isAdmin]);

  // Activate or deactivate an account
  async function updateAccountStatus(
    accountId: number,
    accountStatus: "active" | "deactivated"
  ) {
    try {
      setAccountsError("");

      await apiRequest(`/admin/accounts/${accountId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ accountStatus }),
      });

      // Update the account status in the React state
      setAccounts((previousAccounts) =>
        previousAccounts.map((account) =>
          account.user_id === accountId
            ? { ...account, account_status: accountStatus }
            : account
        )
      );
    } catch (error) {
      setAccountsError(
        error instanceof Error
          ? error.message
          : "Could not update account status"
      );
    }
  }

  // Logout
  async function logout() {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // Continue logout even if the API request fails
    }

    setAccessToken(null);
    onLogout();
  }

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <button
          className="brand"
          onClick={() => setActive("Overview")}
        >
          <span className="brand-mark">f</span>
          foodbridge
        </button>

        <div className="side-user">
          <div className="user-avatar">
            {user.fullName.slice(0, 1).toUpperCase()}
          </div>

          <div>
            <strong>{user.fullName}</strong>
            <small>{roleLabel}</small>
          </div>
        </div>

        <p className="side-label">WORKSPACE</p>

        {[
          "Overview",
          ...(isAdmin
            ? ["Accounts", "Message monitoring"]
            : user.role === "business"
              ? ["My listings", "Incoming requests", "Messages"]
              : ["Browse donations", "My requests", "Messages"]),
          "Pickup management",
        ].map((item) => (
          <button
            key={item}
            className={`side-link ${
              active === item ? "selected" : ""
            }`}
            onClick={() => setActive(item)}
          >
            {item}
          </button>
        ))}

        <div className="sidebar-bottom">
          <button className="side-link" onClick={logout}>
            ↗ Log out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dash-header">
          <div>
            <span className="muted">FoodBridge workspace</span>
            <h1>{active}</h1>
          </div>

          <span className="status-pill">
            {user.accountStatus}
          </span>
        </header>

        {user.accountStatus !== "active" && user.role !== "admin" && (
          <div className="notice">
            <strong>Your account is pending approval.</strong>
            <p>
              An Admin must activate your account before you can
              use donation features.
            </p>
          </div>
        )}

        {/* Overview section */}
        {active === "Overview" && (
          <>
            <div className="welcome-panel">
              <div>
                <div className="eyebrow">YOUR FOODBRIDGE SPACE</div>
                <h2>
                  Hello, {user.fullName.split(" ")[0]}.
                </h2>
                <p>
                  Small actions can make a meaningful difference
                  in your community.
                </p>
              </div>

              <div className="welcome-symbol">✳</div>
            </div>

            <div className="stat-grid">
              <div className="stat-card">
                <span>Available listings</span>
                <strong>{listings.length}</strong>
                <small>Shared across FoodBridge</small>
              </div>

              <div className="stat-card">
                <span>Your role</span>
                <strong className="stat-role">{roleLabel}</strong>
                <small>Access based on your account</small>
              </div>

              <div className="stat-card">
                <span>Account status</span>
                <strong className="stat-role">
                  {user.accountStatus}
                </strong>
                <small>Managed by FoodBridge Admin</small>
              </div>
            </div>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Available food donations</h3>
                  <p>
                    Explore current listings from businesses.
                  </p>
                </div>

                <button
                  className="text-button"
                  onClick={() =>
                    setActive(
                      isAdmin
                        ? "Accounts"
                        : user.role === "business"
                          ? "My listings"
                          : "Browse donations"
                    )
                  }
                >
                  View section →
                </button>
              </div>

              {error && <p className="form-error">{error}</p>}

              {listings.length === 0 ? (
                <p className="empty-state">
                  No listings are available yet. When businesses
                  publish donations, they will appear here.
                </p>
              ) : (
                <div className="listing-grid">
                  {listings.slice(0, 6).map((item) => (
                    <article
                      className="listing-card"
                      key={item.listing_id}
                    >
                      <div className="listing-art">🥬</div>

                      <div className="listing-info">
                        <span className="category-label">
                          {item.category_name ?? "Food donation"}
                        </span>

                        <h4>{item.food_name}</h4>

                        <p>
                          {item.description ??
                            "Surplus food shared with the community."}
                        </p>

                        <strong>
                          {Number(item.total_quantity) -
                            Number(item.reserved_quantity) -
                            Number(item.collected_quantity)}{" "}
                          {item.unit_symbol ?? ""} available
                        </strong>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* Admin Accounts section */}
        {active === "Accounts" && isAdmin && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Registered accounts</h3>
                <p>
                  Review and manage Business and Receiving
                  Organization accounts.
                </p>
              </div>
            </div>

            {accountsLoading && <p>Loading accounts...</p>}

            {accountsError && (
              <p className="form-error">{accountsError}</p>
            )}

            {!accountsLoading &&
              accounts.length === 0 &&
              !accountsError && (
                <p className="empty-state">
                  No registered accounts found.
                </p>
              )}

            <div className="account-list">
              {accounts.map((account) => (
                <article
                  className="account-card"
                  key={account.user_id}
                >
                  <div>
                    <h4>{account.full_name}</h4>

                    <p>{account.email}</p>

                    <small>
                      {account.business_name ||
                        account.organization_name ||
                        account.role}
                    </small>

                    <p>
                      Status:{" "}
                      <strong>{account.account_status}</strong>
                    </p>
                  </div>

                  {account.account_status === "active" ? (
                    <button
                      className="text-button"
                      onClick={() =>
                        updateAccountStatus(
                          account.user_id,
                          "deactivated"
                        )
                      }
                    >
                      Deactivate
                    </button>
                  ) : (
                    <button
                      className="text-button"
                      onClick={() =>
                        updateAccountStatus(
                          account.user_id,
                          "active"
                        )
                      }
                    >
                      Activate
                    </button>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Other dashboard sections */}
        {active !== "Overview" && active !== "Accounts" && (
          <section className="panel">
            <div className="eyebrow">
              {roleLabel.toUpperCase()}
            </div>

            <h2>{active}</h2>

            <p className="muted">
              This workspace section will be implemented step
              by step, connecting its React components to the
              matching Express routes and PostgreSQL queries.
            </p>

            {active === "Message monitoring" && (
              <p>
                Admin has read-only message monitoring through
                <code> /api/admin/messages</code>.
              </p>
            )}
          </section>
        )}
      </main>
    </div>
  );
}