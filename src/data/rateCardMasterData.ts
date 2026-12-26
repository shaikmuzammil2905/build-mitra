export interface UniversalCategory {
  id: string;
  order: number;
  name: string;
  type: 'Service' | 'Supplier' | 'Both';
  description: string;
  image: string;
  active: boolean;
  allowRegistration: boolean;
  showToCustomers: boolean;
  providersCount: number;
  suppliersCount: number;
}

export interface UniversalRateItem {
  id: string;
  categoryId: string;
  code: string;
  hsnSac: string;
  gstPct: number;
  name: string;
  itemType: 'Core' | 'Turnkey' | 'Bulk';
  unit: string;
  scope: string;
  l1Rate: number;
  maxMarkupPct: number;
  maxRate: number;
  effectiveFrom: string;
  visibleInMarketplace: boolean;
  active: boolean;
}

export const formatINR2 = (val: number) =>
  `₹${Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export interface MeasurementUnit {
  id: string;
  name: string;
  code: string;
  type: 'Area' | 'Length' | 'Volume' | 'Time' | 'Service' | 'Weight' | 'Quantity';
  active: boolean;
}

export interface ScopeTypeItem {
  id: string;
  name: string;
  code: string;
  description: string;
  active: boolean;
}

export interface LocationRateItem {
  id: string;
  categoryId: string;
  itemId: string;
  itemName: string;
  state: string;
  district: string;
  city: string;
  pinCode: string;
  unit: string;
  scope: string;
  l1Rate: number;
  maxRate: number;
  active: boolean;
}

export interface PartnerRateSubmission {
  id: string;
  categoryName: string;
  submittedBy: string;
  partnerType: 'Service Provider' | 'Material Supplier';
  planName: string;
  submittedOn: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Revision';
  remarks?: string;
  items: {
    name: string;
    unit: string;
    l1Rate: number;
    maxRate: number;
    partnerRate: number;
  }[];
}

export interface CategorySubscriptionPlan {
  id: string;
  name: string;
  planType: 'Service Provider' | 'Material Supplier' | 'Both (Provider + Supplier)';
  duration: string;
  price: number;
  features: string[];
  subscribers: number;
  status: 'Active' | 'Suspended';
}

const RAW_30_CATEGORIES: { name: string; type: 'Service' | 'Supplier' | 'Both'; desc: string }[] = [
  { name: 'Painting & Texture', type: 'Service', desc: 'All types of painting, repainting, texture and decorative wall finishes.' },
  { name: 'Civil & Masonry', type: 'Service', desc: 'Block masonry, RCC shuttering, compound walls and turnkey civil works.' },
  { name: 'Bulk Material Suppliers', type: 'Supplier', desc: 'Aggregates, M-Sand, P-Sand, red bricks and AAC block bulk deliveries.' },
  { name: 'Cement & Steel Suppliers', type: 'Supplier', desc: 'OPC/PPC cement bags, TMT bars, binding wire and structural steel.' },
  { name: 'Hardware & Fasteners Supply', type: 'Supplier', desc: 'Door hinges, locks, anchors, fasteners and construction hardware.' },
  { name: 'uPVC Windows & Doors', type: 'Both', desc: 'Sliding, casement and fixed uPVC frames with toughened glazing.' },
  { name: 'Aluminium Windows & Glazing', type: 'Both', desc: 'Powder-coated and anodized aluminium partitions and windows.' },
  { name: 'Door Frame & Shutter', type: 'Both', desc: 'Teak wood, WPC, flush doors and laminated main door shutters.' },
  { name: 'Carpentry & Woodwork', type: 'Service', desc: 'Custom wardrobes, wooden frames, shelving and furniture carpentry.' },
  { name: 'Interiors & Modular Kitchen', type: 'Both', desc: 'Modular kitchens, TV units, wardrobes and full home interiors.' },
  { name: 'Tiles & Flooring', type: 'Both', desc: 'Vitrified tiles, ceramic wall tiles, epoxy grouting and wooden flooring.' },
  { name: 'Granite & Marble Works', type: 'Both', desc: 'Kitchen countertops, staircase cladding, Italian marble laying and polish.' },
  { name: 'Shuttering & Column Boxes', type: 'Service', desc: 'Steel centering plates, props, column boxes and slab formwork.' },
  { name: 'Bar Bending & Steel Fixing', type: 'Service', desc: 'Footing, column, beam and slab reinforcement cutting and tying.' },
  { name: 'Plastering Works', type: 'Service', desc: 'Internal wall plaster, external rough plaster and ceiling neeru finish.' },
  { name: 'Waterproofing Works', type: 'Service', desc: 'Terrace chemical coating, bathroom sunken treatment and sump sealing.' },
  { name: 'Electrical', type: 'Service', desc: 'Concealed conduit wiring, DB dressing, earthing and fixture installation.' },
  { name: 'Plumbing', type: 'Service', desc: 'CPVC/UPVC concealed piping, sanitary ware fixing and overhead tank lines.' },
  { name: 'Fabricators (MS / SS)', type: 'Both', desc: 'MS safety grills, SS balcony railings, staircase handrails and gates.' },
  { name: 'False Ceiling', type: 'Service', desc: 'Gypsum board ceiling, POP cornice, grid ceiling and cove lighting.' },
  { name: 'Glass & Mirror Works', type: 'Both', desc: 'Toughened shower cubicles, glass railings and decorative mirrors.' },
  { name: 'Anti-Termite & Pest Control', type: 'Service', desc: 'Pre-construction soil treatment and post-construction termite control.' },
  { name: 'Borewell, Soil Test & Core Cutting', type: 'Service', desc: '6.5-inch borewell drilling, geotechnical soil testing and RCC core cutting.' },
  { name: 'Solar & Rainwater Harvesting', type: 'Both', desc: 'On-grid rooftop solar panels, solar water heaters and RWH recharge pits.' },
  { name: 'Repairs & Maintenance', type: 'Service', desc: 'Crack filling, seepage repair, door alignment and handyman visits.' },
  { name: 'Deep Cleaning', type: 'Service', desc: 'Post-construction deep cleaning, sofa/carpet wash and facade cleaning.' },
  { name: 'Gardening & Landscaping', type: 'Service', desc: 'Lawn turfing, terrace gardens, vertical green walls and irrigation.' },
  { name: 'Catering Services', type: 'Service', desc: 'Griha Pravesh, Bhoomi Pooja and site event catering packages.' },
  { name: 'House Decoration & Lightings', type: 'Service', desc: 'Festival lighting, floral housewarming decor and facade illumination.' },
  { name: 'General Labour & Machinery Rental', type: 'Both', desc: 'Skilled/unskilled labour supply, JCB, concrete mixers and vibrators.' },
];

const CATEGORY_IMAGES: string[] = [
  '/assets/cat_painting.jpg',
  '/assets/cat_bricks.jpg',
  '/assets/cat_aggregates.jpg',
  '/assets/cat_steel.jpg',
  '/assets/heavy_construction_materials.jpg',
  '/assets/admin_3d_contemporary.jpg',
  '/assets/admin_3d_office.jpg',
  '/assets/turnkey_architectural_construction.jpg',
  '/assets/services.jpg',
  '/assets/admin_hero_villa.jpg',
  '/assets/floor-plans.jpg',
  '/assets/cat_aggregates.jpg',
  '/assets/building_construction_site.jpg',
  '/assets/cat_steel.jpg',
  '/assets/cat_cement.jpg',
  '/assets/cat_plumbing.jpg',
  '/assets/cat_electrical.jpg',
  '/assets/cat_plumbing.jpg',
  '/assets/cat_steel.jpg',
  '/assets/admin_3d_contemporary.jpg',
  '/assets/admin_3d_office.jpg',
  '/assets/housekeeping_gloves.jpg',
  '/assets/structural_civil_engineers.jpg',
  '/assets/engineering.jpg',
  '/assets/services.jpg',
  '/assets/cleaning_staff.jpg',
  '/assets/admin_hero_villa.jpg',
  '/assets/housekeeping_gloves.jpg',
  '/assets/cat_electrical.jpg',
  '/assets/labour.jpg',
];

export const INITIAL_UNIVERSAL_CATEGORIES: UniversalCategory[] = RAW_30_CATEGORIES.map((c, idx) => ({
  id: `CAT-${String(idx + 1).padStart(2, '0')}`,
  order: idx + 1,
  name: c.name,
  type: c.type,
  description: c.desc,
  image: CATEGORY_IMAGES[idx] || '/assets/services.jpg',
  active: true,
  allowRegistration: true,
  showToCustomers: true,
  providersCount: 14 + ((idx * 7) % 52),
  suppliersCount: c.type === 'Service' ? 0 : 8 + ((idx * 5) % 28),
}));

const EXACT_EXCEL_ITEMS: Record<string, { name: string; unit: string; scope: string; l1: number; type: 'Core' | 'Turnkey' | 'Bulk' }[]> = {
  'CAT-01': [
    { name: 'Minimum Labour Charge (8 Hrs/Day)', unit: 'Day', scope: 'Labour Only', l1: 1000, type: 'Core' },
    { name: 'New Paint (Interior / Wall)', unit: 'Sq. ft.', scope: 'Labour + Material', l1: 20, type: 'Core' },
    { name: 'Repainting (Existing Surface)', unit: 'Sq. ft.', scope: 'Labour + Material', l1: 14, type: 'Core' },
    { name: 'Exterior Weatherproof Emulsion', unit: 'Sq. ft.', scope: 'Labour + Material', l1: 22, type: 'Core' },
    { name: 'Texture Finish', unit: 'Sq. ft.', scope: 'Labour + Material', l1: 20, type: 'Core' },
    { name: 'Designer / Royal Play Finish', unit: 'Sq. ft.', scope: 'Labour + Material', l1: 40, type: 'Core' },
    { name: 'Turnkey – Standard (Paint + Material)', unit: 'Sq. ft.', scope: 'Turnkey (With Material)', l1: 32, type: 'Turnkey' },
    { name: 'Turnkey – Premium (Texture + Paint)', unit: 'Sq. ft.', scope: 'Turnkey (With Material)', l1: 48, type: 'Turnkey' },
  ],
  'CAT-02': [
    { name: 'Mason + Helper Charge', unit: 'Day', scope: 'Labour Only', l1: 1800, type: 'Core' },
    { name: 'Block / Brick Masonry', unit: 'Sq. ft.', scope: 'Labour Only', l1: 35, type: 'Core' },
    { name: 'RCC Shuttering and Bar Bending', unit: 'Sq. ft.', scope: 'Labour Only', l1: 65, type: 'Core' },
    { name: 'Compound Wall Masonry', unit: 'Running Ft.', scope: 'Labour + Material', l1: 180, type: 'Core' },
    { name: 'Sump / Septic Tank Construction', unit: 'Litre', scope: 'Turnkey (With Material)', l1: 12, type: 'Core' },
    { name: 'Wall Sill Concrete Band', unit: 'Running Ft.', scope: 'Labour + Material', l1: 45, type: 'Core' },
    { name: 'Turnkey Civil Structure', unit: 'Sq. ft.', scope: 'Turnkey (With Material)', l1: 1150, type: 'Turnkey' },
    { name: 'Turnkey Full Home Construction', unit: 'Sq. ft.', scope: 'Turnkey (With Material)', l1: 1850, type: 'Turnkey' },
  ],
  'CAT-04': [
    { name: 'OPC 53 Grade Cement', unit: 'Bag', scope: 'Material Supply', l1: 385, type: 'Core' },
    { name: 'PPC / PSC Cement', unit: 'Bag', scope: 'Material Supply', l1: 365, type: 'Core' },
    { name: 'TMT Steel 8–12mm', unit: 'Kg', scope: 'Material Supply', l1: 64, type: 'Core' },
    { name: 'TMT Steel 16–25mm', unit: 'Kg', scope: 'Material Supply', l1: 63, type: 'Core' },
    { name: 'GI Binding Wire', unit: 'Kg', scope: 'Material Supply', l1: 88, type: 'Core' },
    { name: 'MS Structural Steel', unit: 'Kg', scope: 'Material Supply', l1: 72, type: 'Core' },
    { name: '100-Bag Cement Bulk Delivery', unit: 'Lot', scope: 'Material Supply', l1: 37500, type: 'Bulk' },
    { name: '1-Ton TMT Steel + Unloading', unit: 'Ton', scope: 'Material Supply', l1: 63500, type: 'Bulk' },
  ],
};

const CATEGORY_PREFIX_MAP: Record<string, { prefix: string; hsn: string; gst: number }> = {
  'CAT-01': { prefix: 'PNT', hsn: '995473', gst: 18 },
  'CAT-02': { prefix: 'CIV', hsn: '995411', gst: 18 },
  'CAT-03': { prefix: 'BLK', hsn: '251710', gst: 5 },
  'CAT-04': { prefix: 'CEM', hsn: '252329', gst: 28 },
  'CAT-05': { prefix: 'HRD', hsn: '731815', gst: 18 },
};

export function generateAll240RateItems(defaultCapPct = 0): UniversalRateItem[] {
  const list: UniversalRateItem[] = [];
  INITIAL_UNIVERSAL_CATEGORIES.forEach((cat) => {
    const meta = CATEGORY_PREFIX_MAP[cat.id] || {
      prefix: cat.name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase().padEnd(3, 'X'),
      hsn: cat.type === 'Supplier' ? '681099' : '995479',
      gst: 18,
    };
    const preset = EXACT_EXCEL_ITEMS[cat.id];
    if (preset) {
      preset.forEach((item, idx) => {
        list.push({
          id: `${cat.id}-ITEM-${idx + 1}`,
          categoryId: cat.id,
          code: `${meta.prefix}${String(idx + 1).padStart(4, '0')}`,
          hsnSac: meta.hsn,
          gstPct: meta.gst,
          name: item.name,
          itemType: item.type,
          unit: item.unit,
          scope: item.scope,
          l1Rate: item.l1,
          maxMarkupPct: defaultCapPct,
          maxRate: Number((item.l1 * (1 + defaultCapPct / 100)).toFixed(2)),
          effectiveFrom: '23 Dec 2026',
          visibleInMarketplace: true,
          active: true,
        });
      });
    } else {
      const isSup = cat.type === 'Supplier';
      const defaultUnit = isSup ? 'Unit' : 'Sq. ft.';
      const defaultScope = isSup ? 'Material Supply' : 'Labour + Material';
      const coreLabels = [
        `${cat.name} – Minimum Inspection / Visit`,
        `${cat.name} – Standard Work`,
        `${cat.name} – Premium Grade Work`,
        `${cat.name} – Repair / Alteration`,
        `${cat.name} – Heavy Duty Execution`,
        `${cat.name} – Express Completion`,
      ];
      coreLabels.forEach((lbl, idx) => {
        const l1 = idx === 0 ? 600 : 45 + idx * 25;
        list.push({
          id: `${cat.id}-ITEM-${idx + 1}`,
          categoryId: cat.id,
          code: `${meta.prefix}${String(idx + 1).padStart(4, '0')}`,
          hsnSac: meta.hsn,
          gstPct: meta.gst,
          name: lbl,
          itemType: 'Core',
          unit: idx === 0 ? 'Visit' : defaultUnit,
          scope: idx === 0 ? 'Labour Only' : defaultScope,
          l1Rate: l1,
          maxMarkupPct: defaultCapPct,
          maxRate: Number((l1 * (1 + defaultCapPct / 100)).toFixed(2)),
          effectiveFrom: '23 Dec 2026',
          visibleInMarketplace: true,
          active: true,
        });
      });
      const turnkeyRates = [
        { name: `${cat.name} – Turnkey Standard Package`, l1: 350, type: (isSup ? 'Bulk' : 'Turnkey') as 'Bulk' | 'Turnkey' },
        { name: `${cat.name} – Turnkey / Bulk Premium`, l1: 580, type: (isSup ? 'Bulk' : 'Turnkey') as 'Bulk' | 'Turnkey' },
      ];
      turnkeyRates.forEach((t, idx) => {
        const num = 7 + idx;
        list.push({
          id: `${cat.id}-ITEM-${num}`,
          categoryId: cat.id,
          code: `${meta.prefix}${String(num).padStart(4, '0')}`,
          hsnSac: meta.hsn,
          gstPct: meta.gst,
          name: t.name,
          itemType: t.type,
          unit: isSup ? 'Lot' : 'Sq. ft.',
          scope: isSup ? 'Material Supply' : 'Turnkey (With Material)',
          l1Rate: t.l1,
          maxMarkupPct: defaultCapPct,
          maxRate: Number((t.l1 * (1 + defaultCapPct / 100)).toFixed(2)),
          effectiveFrom: '23 Dec 2026',
          visibleInMarketplace: true,
          active: true,
        });
      });
    }
  });
  return list;
}

export const INITIAL_MEASUREMENT_UNITS: MeasurementUnit[] = [
  { id: 'U-1', name: 'Square Feet', code: 'SQFT', type: 'Area', active: true },
  { id: 'U-2', name: 'Square Metre', code: 'SQM', type: 'Area', active: true },
  { id: 'U-3', name: 'Running Feet', code: 'RFT', type: 'Length', active: true },
  { id: 'U-4', name: 'Cubic Feet', code: 'CFT', type: 'Volume', active: true },
  { id: 'U-5', name: 'Cubic Metre', code: 'CUM', type: 'Volume', active: true },
  { id: 'U-6', name: 'Day', code: 'DAY', type: 'Time', active: true },
  { id: 'U-7', name: 'Hour', code: 'HR', type: 'Time', active: true },
  { id: 'U-8', name: 'Visit', code: 'VISIT', type: 'Service', active: true },
  { id: 'U-9', name: 'Job', code: 'JOB', type: 'Service', active: true },
  { id: 'U-10', name: 'Kilogram', code: 'KG', type: 'Weight', active: true },
  { id: 'U-11', name: 'Ton', code: 'TON', type: 'Weight', active: true },
  { id: 'U-12', name: 'Bag', code: 'BAG', type: 'Quantity', active: true },
  { id: 'U-13', name: 'Block', code: 'BLK', type: 'Quantity', active: true },
  { id: 'U-14', name: 'Unit', code: 'UNIT', type: 'Quantity', active: true },
  { id: 'U-15', name: 'Litre', code: 'LTR', type: 'Volume', active: true },
  { id: 'U-16', name: 'Load', code: 'LOAD', type: 'Quantity', active: true },
  { id: 'U-17', name: 'Lot', code: 'LOT', type: 'Quantity', active: true },
  { id: 'U-18', name: 'Pair', code: 'PAIR', type: 'Quantity', active: true },
  { id: 'U-19', name: 'Set', code: 'SET', type: 'Quantity', active: true },
  { id: 'U-20', name: 'Box', code: 'BOX', type: 'Quantity', active: true },
  { id: 'U-21', name: 'Kit', code: 'KIT', type: 'Quantity', active: true },
  { id: 'U-22', name: 'Plate', code: 'PLATE', type: 'Quantity', active: true },
  { id: 'U-23', name: 'Event', code: 'EVENT', type: 'Service', active: true },
  { id: 'U-24', name: 'Person', code: 'PERSON', type: 'Service', active: true },
  { id: 'U-25', name: 'Year', code: 'YR', type: 'Time', active: true },
  { id: 'U-26', name: 'Trip', code: 'TRIP', type: 'Service', active: false },
  { id: 'U-27', name: 'Door', code: 'DOOR', type: 'Quantity', active: true },
];

export const INITIAL_SCOPE_TYPES: ScopeTypeItem[] = [
  { id: 'SC-1', name: 'Labour Only', code: 'LAB', description: 'Workmanship / labour charges only (material not included)', active: true },
  { id: 'SC-2', name: 'Labour + Material', code: 'LABMAT', description: 'Labour with required specified materials', active: true },
  { id: 'SC-3', name: 'Material Supply', code: 'MAT', description: 'Supply of materials only', active: true },
  { id: 'SC-4', name: 'Turnkey (With Material)', code: 'TURNKEY', description: 'Complete work including labour, material & finishing', active: true },
  { id: 'SC-5', name: 'Equipment Only', code: 'EQP', description: 'Equipment / machinery on rental (no operator)', active: true },
  { id: 'SC-6', name: 'With Operator', code: 'EQP-OP', description: 'Equipment with trained operator / driver', active: true },
  { id: 'SC-7', name: 'With Fuel & Operator', code: 'EQP-FOP', description: 'Equipment with fuel and operator', active: true },
  { id: 'SC-8', name: 'Rental + Fixing', code: 'RENT-FIX', description: 'Rent of item including installation / fixing', active: true },
  { id: 'SC-9', name: 'With Driver', code: 'VEH-DRV', description: 'Vehicle / machinery with driver', active: false },
  { id: 'SC-10', name: 'Complete Package', code: 'PACKAGE', description: 'End-to-end package as per defined scope', active: true },
];

export const INITIAL_LOCATION_RATES: LocationRateItem[] = [
  { id: 'LOC-1', categoryId: 'CAT-01', itemId: 'CAT-01-ITEM-2', itemName: 'New Paint (Interior / Wall)', state: 'Telangana', district: 'Hyderabad', city: 'Hitech City', pinCode: '500081', unit: 'Sq. ft.', scope: 'Labour + Material', l1Rate: 22, maxRate: 24.2, active: true },
  { id: 'LOC-2', categoryId: 'CAT-01', itemId: 'CAT-01-ITEM-2', itemName: 'New Paint (Interior / Wall)', state: 'Telangana', district: 'Hyderabad', city: 'Gachibowli', pinCode: '500032', unit: 'Sq. ft.', scope: 'Labour + Material', l1Rate: 21, maxRate: 23.1, active: true },
  { id: 'LOC-3', categoryId: 'CAT-01', itemId: 'CAT-01-ITEM-2', itemName: 'New Paint (Interior / Wall)', state: 'Karnataka', district: 'Bengaluru', city: 'Whitefield', pinCode: '560066', unit: 'Sq. ft.', scope: 'Labour + Material', l1Rate: 24, maxRate: 26.4, active: true },
  { id: 'LOC-4', categoryId: 'CAT-04', itemId: 'CAT-04-ITEM-1', itemName: 'OPC 53 Grade Cement', state: 'Telangana', district: 'Hyderabad', city: 'Kukatpally', pinCode: '500072', unit: 'Bag', scope: 'Material Supply', l1Rate: 390, maxRate: 429, active: true },
];

export const INITIAL_RATE_SUBMISSIONS: PartnerRateSubmission[] = [
  {
    id: 'RC-2026-1189',
    categoryName: 'Painting & Texture',
    submittedBy: 'Sri Sai Painting Services',
    partnerType: 'Service Provider',
    planName: 'Active – Pro Plan',
    submittedOn: '23 Dec 2026, 10:24 AM',
    status: 'Pending',
    items: [
      { name: 'Minimum Labour Charge', unit: 'Day', l1Rate: 1000, maxRate: 1100, partnerRate: 1050 },
      { name: 'New Paint (Interior / Wall)', unit: 'Sq. ft.', l1Rate: 20, maxRate: 22, partnerRate: 21 },
      { name: 'Repainting (Existing)', unit: 'Sq. ft.', l1Rate: 14, maxRate: 15.4, partnerRate: 14 },
      { name: 'Exterior Weatherproof Emulsion', unit: 'Sq. ft.', l1Rate: 22, maxRate: 24.2, partnerRate: 26 },
      { name: 'Texture Finish', unit: 'Sq. ft.', l1Rate: 20, maxRate: 22, partnerRate: 20 },
      { name: 'Designer / Royal Play Finish', unit: 'Sq. ft.', l1Rate: 40, maxRate: 44, partnerRate: 42 },
    ],
  },
  {
    id: 'RC-2026-1188',
    categoryName: 'Electrical',
    submittedBy: 'Spark Electricals',
    partnerType: 'Service Provider',
    planName: 'Active – Basic Plan',
    submittedOn: '23 Dec 2026, 09:40 AM',
    status: 'Approved',
    items: [
      { name: 'Minimum Inspection Visit', unit: 'Visit', l1Rate: 600, maxRate: 660, partnerRate: 590 },
      { name: 'Concealed Wiring Point', unit: 'Sq. ft.', l1Rate: 70, maxRate: 77, partnerRate: 72 },
    ],
  },
  {
    id: 'RC-2026-1186',
    categoryName: 'Cement & Steel Suppliers',
    submittedBy: 'Sri Sai Cement Traders',
    partnerType: 'Material Supplier',
    planName: 'Active – Supplier Plan',
    submittedOn: '22 Dec 2026, 03:02 PM',
    status: 'Pending',
    items: [
      { name: 'OPC 53 Grade Cement', unit: 'Bag', l1Rate: 385, maxRate: 423.5, partnerRate: 410 },
      { name: 'TMT Steel 8–12mm', unit: 'Kg', l1Rate: 64, maxRate: 70.4, partnerRate: 68 },
    ],
  },
];

export const INITIAL_CATEGORY_SUBSCRIPTION_PLANS: CategorySubscriptionPlan[] = [
  { id: 'SP-1', name: 'Basic Plan', planType: 'Service Provider', duration: '3 Months', price: 999, features: ['Business Listing', 'Category Tags', 'Profile & Contact Details', 'Call & WhatsApp Leads', 'Location Coverage', 'Enquiry Notifications'], subscribers: 428, status: 'Active' },
  { id: 'SP-2', name: 'Standard Plan', planType: 'Service Provider', duration: '6 Months', price: 1999, features: ['Business Listing', 'Category Tags', 'Higher Visibility', 'Call & WhatsApp Leads', 'Portfolio Gallery', 'Enquiry Notifications', 'Lead Analytics', 'Profile Views'], subscribers: 312, status: 'Active' },
  { id: 'SP-3', name: 'Premium Plan', planType: 'Service Provider', duration: '12 Months', price: 3499, features: ['Business Listing', 'Category Tags', 'Higher Visibility', 'Call & WhatsApp Leads', 'Priority in Search', 'Lead Analytics', 'Verified Badge', 'Business Reports'], subscribers: 286, status: 'Active' },
  { id: 'SP-4', name: 'Supplier Plan', planType: 'Material Supplier', duration: '6 Months', price: 1999, features: ['Material Catalog', 'Bulk Enquiry Leads', 'PIN Code Coverage', 'WhatsApp Orders'], subscribers: 102, status: 'Active' },
  { id: 'SP-5', name: 'Supplier Premium', planType: 'Material Supplier', duration: '12 Months', price: 3999, features: ['Featured Supplier Slot', 'Bulk & Retail Rates', 'Priority Search', 'Analytics'], subscribers: 48, status: 'Active' },
  { id: 'SP-6', name: 'Combo Plan', planType: 'Both (Provider + Supplier)', duration: '12 Months', price: 4999, features: ['Dual Service + Material Listing', 'Unlimited Leads', 'Priority Search', 'Dedicated Account Manager'], subscribers: 36, status: 'Active' },
];
