-- Development/demo catalogue data for The Toy Pitshop.
-- Safe to re-run: rows are matched by stable slugs and updated.
insert into public.categories (name, slug, description, display_order, is_active)
values
  ('Die-Cast', 'die-cast', 'Detailed miniature cars for every collection', 1, true),
  ('RC Cars', 'rc-cars', 'Remote-control machines built for action', 2, true),
  ('Model Kits', 'model-kits', 'Build, customise and display', 3, true),
  ('Accessories', 'accessories', 'Display and care essentials', 4, true)
on conflict (slug) do update set name=excluded.name, description=excluded.description,
  display_order=excluded.display_order, is_active=true;

insert into public.brands (name, slug, is_active)
values
  ('Hot Wheels', 'hot-wheels', true),
  ('Majorette', 'majorette', true),
  ('Maisto', 'maisto', true),
  ('Bburago', 'bburago', true),
  ('Traxxas', 'traxxas', true),
  ('Tamiya', 'tamiya', true)
on conflict (slug) do update set name=excluded.name, is_active=true;

insert into public.products
  (category_id, brand_id, name, slug, short_description, sku, price, currency, scale, stock_quantity, is_active, is_featured, is_new_arrival, is_limited)
select c.id, b.id, v.name, v.slug, v.description, v.sku, v.price, 'INR', v.scale, v.stock, true, v.featured, v.new_arrival, v.limited
from (values
  ('Hot Wheels Street Racer','hw-street-racer','die-cast','hot-wheels','Collector-style street machine','TP-DEMO-001',299::numeric,'1:64',24,true,false,false),
  ('Majorette Vintage Coupe','majorette-vintage-coupe','die-cast','majorette','Classic-inspired miniature coupe','TP-DEMO-002',449,'1:64',12,true,true,false),
  ('Maisto Supercar Series','maisto-supercar-series','die-cast','maisto','Sculpted supercar display model','TP-DEMO-003',799,'1:24',8,true,false,true),
  ('Bburago Track Edition','b burago-track-edition','die-cast','b burago','Track-inspired collector model','TP-DEMO-004',999,'1:18',5,true,true,true),
  ('Traxxas Trail Runner','traxxas-trail-runner','rc-cars','traxxas','Demo listing for an RC off-road platform','TP-DEMO-005',12999,'1:10',3,true,true,false),
  ('Tamiya Rally Chassis','tamiya-rally-chassis','rc-cars','tamiya','Demo listing for a rally RC build','TP-DEMO-006',8999,'1:10',4,false,true,false),
  ('Pit Lane Display Stand','pit-lane-display-stand','accessories','maisto','Display accessory for miniature collections','TP-DEMO-007',599,'Universal',15,false,true,false),
  ('Model Builder Starter Kit','model-builder-starter-kit','model-kits','tamiya','Starter kit listing for model builders','TP-DEMO-008',1499,'1:24',6,false,true,false)
) as v(name,slug,category_slug,brand_slug,description,sku,price,scale,stock,featured,new_arrival,limited)
join public.categories c on c.slug=v.category_slug
join public.brands b on b.slug=case v.brand_slug when 'b burago' then 'b burago' else v.brand_slug end
on conflict (slug) do update set
  short_description=excluded.short_description, price=excluded.price, scale=excluded.scale,
  stock_quantity=excluded.stock_quantity, is_active=true, is_featured=excluded.is_featured,
  is_new_arrival=excluded.is_new_arrival, is_limited=excluded.is_limited;
