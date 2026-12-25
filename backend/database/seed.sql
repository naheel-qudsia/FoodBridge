-- Initial food categories
INSERT INTO food_categories (category_name, description) VALUES
    ('Bakery',              'Bread, pastries and baked goods'),
    ('Fruits & Vegetables', 'Fresh produce'),
    ('Dairy',               'Milk, cheese, yogurt and eggs'),
    ('Meat & Poultry',      'Fresh or cooked meat and poultry'),
    ('Prepared Meals',      'Cooked meals and ready-to-eat food'),
    ('Canned & Packaged',   'Shelf-stable packaged food'),
    ('Grains & Pasta',      'Rice, pasta, flour and cereals'),
    ('Beverages',           'Drinks and juices'),
    ('Other',               'Anything that does not fit another category')
ON CONFLICT (category_name) DO NOTHING;


-- Initial measurement units
INSERT INTO measurement_units (unit_name, unit_symbol, description) VALUES
    ('Kilogram',   'kg',    'Weight in kilograms'),
    ('Gram',       'g',     'Weight in grams'),
    ('Liter',      'L',     'Volume in liters'),
    ('Milliliter', 'mL',    'Volume in milliliters'),
    ('Package',    'pkg',   'Packaged items'),
    ('Piece',      'pcs',   'Individual items'),
    ('Box',        'box',   'Boxed items'),
    ('Tray',       'tray',  'Prepared food trays'),
    ('Crate',      'crate', 'Crates of produce or goods')
ON CONFLICT (unit_symbol) DO NOTHING;
