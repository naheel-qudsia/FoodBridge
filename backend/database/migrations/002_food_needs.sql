CREATE TABLE IF NOT EXISTS food_needs (
 need_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 receiving_organization_id INTEGER NOT NULL REFERENCES receiving_organizations,
 target_business_id INTEGER REFERENCES businesses,
 pledged_business_id INTEGER REFERENCES businesses,
 category_id INTEGER NOT NULL REFERENCES food_categories,
 unit_id INTEGER NOT NULL REFERENCES measurement_units,
 food_name TEXT NOT NULL CHECK(length(trim(food_name)) BETWEEN 2 AND 160),
 quantity NUMERIC(12,2) NOT NULL CHECK(quantity > 0),
 needed_by DATE NOT NULL,
 notes TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','pledged','cancelled')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK ((status = 'pledged') = (pledged_business_id IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS food_needs_org_idx ON food_needs(receiving_organization_id);
CREATE INDEX IF NOT EXISTS food_needs_target_idx ON food_needs(target_business_id, status, needed_by);
