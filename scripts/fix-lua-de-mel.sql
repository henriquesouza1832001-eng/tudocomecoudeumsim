UPDATE gifts SET title = 'Lua de mel dos noivos', updated_at = CURRENT_TIMESTAMP WHERE title = 'Lua de eml dos noivos';
UPDATE gifts SET description = REPLACE(description, 'Lua de eml', 'Lua de mel'), updated_at = CURRENT_TIMESTAMP WHERE description LIKE '%Lua de eml%';
