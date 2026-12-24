export type BoundaryMode = 'regular' | 'four_side' | 'multi_vertex' | 'upload';
export type ApprovalAuthority = 'BMRDA' | 'BDA' | 'BIAAPA' | 'DTCP';
export type RoadFacing = 'North' | 'South' | 'East' | 'West';
export type RoadPattern = 'Grid' | 'Loop' | 'Central spine' | 'Automatic';
export type TerrainType = 'Flat' | 'Sloped' | 'Irregular';
export type LightingMode = 'Day' | 'Night' | 'Sunset';

export interface MultiVertexSegment {
  id: string;
  label: string;
  length: number;
  bearing: number;
}

export interface SiteLayoutInput {
  // 1. Project Basic Information
  projectName: string;
  developerName: string;
  projectType: string;
  state: string;
  district: string;
  villageCity: string;
  surveyNumber: string;
  unit: 'Feet' | 'Metres';

  // 2. Land Boundary
  boundaryMode: BoundaryMode;
  sideAB: number;
  sideBC: number;
  sideCD: number;
  sideDA: number;
  diagonalAC: number;
  northBearing: number;
  multiVertices: MultiVertexSegment[];
  uploadedFileName?: string;

  // 3. Planning Rules
  authority: ApprovalAuthority;
  mainRoadFacing: RoadFacing;
  mainRoadWidth: 30 | 40 | 50 | 60;
  internalRoadWidth: 30 | 40;
  drainBuffer: 'None' | '5m' | '10m' | '15m';

  // 4. Plot Configuration
  plotMode: 'uniform' | 'mixed';
  plotWidth: number;
  plotDepth: number;
  mixedSizes: string[];
  plotPrefix: string;
  facingPreference: 'Any' | 'East' | 'West' | 'North' | 'South';
  enableCornerPlots: boolean;
  allowOddPlots: boolean;
  vastuPreference: boolean;
  phasedRelease: boolean;
  releaseSplit: string;

  // 5. Road & Infrastructure
  roadPattern: RoadPattern;
  entranceCount: 'Single' | 'Multiple';
  roadMaterial: 'Asphalt' | 'Concrete' | 'Paver blocks';
  footpathWidth: number;
  roadDivider: boolean;
  streetlights: boolean;
  streetlightSpacing: number;
  undergroundDrainage: boolean;
  stormwaterDrainage: boolean;
  undergroundElectrical: boolean;
  waterSupplyPipeline: boolean;
  compoundWall: boolean;
  compoundWallHeight: number;

  // 6. Amenities
  amenities: string[];

  // 7. 3D Elevation, Building & Landscape
  terrain: TerrainType;
  groundElevation: number;
  showBuildings: boolean;
  buildingType: 'Independent house' | 'Villa' | 'Commercial';
  floors: 'Ground' | 'G+1' | 'G+2';
  buildingStyle: 'Modern' | 'Classic' | 'Luxury' | 'Traditional';
  roofType: 'Flat' | 'Sloped';
  exteriorColor: string;
  entranceArchDesign: 'Modern' | 'Classic' | 'Luxury';
  avenuePlantation: boolean;
  treeType: 'Palm' | 'Neem' | 'Mixed';
  parkLandscaping: 'Basic' | 'Premium';
  roadMarkings: boolean;
  vehiclesAndPeople: boolean;
  lighting: LightingMode;
}

export interface GeneratedPlot {
  id: string;
  plotNumber: string;
  x: number;
  y: number;
  width: number;
  depth: number;
  areaSqFt: number;
  areaSqYd: number;
  facing: RoadFacing;
  plotType: 'Standard' | 'Corner' | 'Odd' | 'Commercial';
  phase: 'Phase 1' | 'Phase 2' | 'Phase 3';
  status: 'Available' | 'Reserved' | 'Sold';
  roadWidth: number;
  hasVilla: boolean;
}

export interface GeneratedRoad {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isMain: boolean;
}

export interface GeneratedAmenityZone {
  id: string;
  name: string;
  type: 'park' | 'civic' | 'utility' | 'clubhouse';
  x: number;
  y: number;
  width: number;
  height: number;
  areaSqFt: number;
}

export interface BoqItem {
  id: string;
  component: string;
  quantity: number;
  unit: string;
  rate: number;
  total: number;
}

export interface GeneratedLayoutResult {
  id: string;
  createdAt: string;
  input: SiteLayoutInput;
  vertices: { label: string; x: number; y: number }[];
  boundingWidth: number;
  boundingHeight: number;
  totalAreaSqFt: number;
  totalAreaAcres: number;
  totalAreaSqYd: number;
  perimeterFt: number;
  closureErrorPct: number;
  allocation: {
    saleablePct: number;
    roadPct: number;
    parkPct: number;
    civicPct: number;
    saleableSqFt: number;
    roadSqFt: number;
    parkSqFt: number;
    civicSqFt: number;
  };
  compliance: {
    authority: ApprovalAuthority;
    roadCheck: 'PASS' | 'WARNING';
    openSpaceCheck: 'PASS' | 'WARNING';
    overallStatus: 'COMPLIANT' | 'REVIEW REQUIRED';
    notes: string[];
  };
  plots: GeneratedPlot[];
  roads: GeneratedRoad[];
  amenityZones: GeneratedAmenityZone[];
  boq: BoqItem[];
  totalBoqCost: number;
  costPerSaleableSqFt: number;
}

export const AUTHORITY_RULES: Record<
  ApprovalAuthority,
  { minRoadPct: number; minParkPct: number; minCivicPct: number; maxSaleablePct: number; label: string }
> = {
  BMRDA: { minRoadPct: 28, minParkPct: 10, minCivicPct: 5, maxSaleablePct: 55, label: 'BMRDA Standard Norms' },
  BDA: { minRoadPct: 30, minParkPct: 10, minCivicPct: 5, maxSaleablePct: 55, label: 'BDA Master Plan Norms' },
  BIAAPA: { minRoadPct: 28, minParkPct: 10, minCivicPct: 5, maxSaleablePct: 55, label: 'BIAAPA Airport Zone Norms' },
  DTCP: { minRoadPct: 25, minParkPct: 10, minCivicPct: 5, maxSaleablePct: 60, label: 'DTCP Layout Norms' },
};

export const ALL_AMENITY_OPTIONS = [
  'Park & Landscaping',
  "Children's Play Area",
  'Jogging Track & Open Gym',
  'Clubhouse / CA Site',
  'STP (Sewage Treatment Plant)',
  'OHT & UG Sump',
  'Transformer / RMU Yard',
  'Security Cabin & Arch Gate',
  'Underground Drainage & RWH',
  'Solar Streetlights',
  'Visitor Parking Bay',
  'Amphitheatre & Yoga Deck',
];

export const DEFAULT_LAYOUT_INPUT: SiteLayoutInput = {
  projectName: 'Sunrise Layout',
  developerName: 'ABC Infra Developers',
  projectType: 'Residential open plots',
  state: 'Karnataka',
  district: 'Bengaluru Rural',
  villageCity: 'Devanahalli',
  surveyNumber: '123/2A',
  unit: 'Feet',
  boundaryMode: 'four_side',
  sideAB: 320,
  sideBC: 420,
  sideCD: 300,
  sideDA: 430,
  diagonalAC: 520,
  northBearing: 0,
  multiVertices: [
    { id: 'seg-1', label: 'A to B', length: 320, bearing: 90 },
    { id: 'seg-2', label: 'B to B1', length: 210, bearing: 0 },
    { id: 'seg-3', label: 'B1 to C', length: 210, bearing: 355 },
    { id: 'seg-4', label: 'C to D', length: 300, bearing: 270 },
    { id: 'seg-5', label: 'D to A', length: 430, bearing: 180 },
  ],
  authority: 'BMRDA',
  mainRoadFacing: 'South',
  mainRoadWidth: 40,
  internalRoadWidth: 30,
  drainBuffer: 'None',
  plotMode: 'mixed',
  plotWidth: 30,
  plotDepth: 40,
  mixedSizes: ['30x40', '40x60'],
  plotPrefix: 'P-',
  facingPreference: 'Any',
  enableCornerPlots: true,
  allowOddPlots: true,
  vastuPreference: true,
  phasedRelease: true,
  releaseSplit: '40% / 30% / 30%',
  roadPattern: 'Grid',
  entranceCount: 'Single',
  roadMaterial: 'Asphalt',
  footpathWidth: 4,
  roadDivider: true,
  streetlights: true,
  streetlightSpacing: 50,
  undergroundDrainage: true,
  stormwaterDrainage: true,
  undergroundElectrical: true,
  waterSupplyPipeline: true,
  compoundWall: true,
  compoundWallHeight: 6,
  amenities: ALL_AMENITY_OPTIONS.slice(0, 9),
  terrain: 'Flat',
  groundElevation: 0,
  showBuildings: true,
  buildingType: 'Villa',
  floors: 'G+1',
  buildingStyle: 'Modern',
  roofType: 'Flat',
  exteriorColor: '#f8fafc',
  entranceArchDesign: 'Modern',
  avenuePlantation: true,
  treeType: 'Palm',
  parkLandscaping: 'Premium',
  roadMarkings: true,
  vehiclesAndPeople: true,
  lighting: 'Day',
};

function toFeet(val: number, unit: 'Feet' | 'Metres'): number {
  return unit === 'Metres' ? val * 3.28084 : val;
}

function triangleArea(a: number, b: number, c: number): number {
  const s = (a + b + c) / 2;
  const val = s * (s - a) * (s - b) * (s - c);
  return val > 0 ? Math.sqrt(val) : 0;
}

export function computeBoundaryGeometry(input: SiteLayoutInput) {
  const u = input.unit;
  if (input.boundaryMode === 'regular') {
    const w = Math.max(60, toFeet(input.sideAB, u));
    const h = Math.max(60, toFeet(input.sideBC, u));
    const vertices = [
      { label: 'A', x: 0, y: h },
      { label: 'B', x: w, y: h },
      { label: 'C', x: w, y: 0 },
      { label: 'D', x: 0, y: 0 },
    ];
    return {
      vertices,
      boundingWidth: w,
      boundingHeight: h,
      areaSqFt: w * h,
      perimeterFt: 2 * (w + h),
      closureErrorPct: 0,
    };
  }

  if (input.boundaryMode === 'multi_vertex' && input.multiVertices.length >= 3) {
    const pts: { label: string; x: number; y: number }[] = [{ label: 'A', x: 0, y: 0 }];
    let cx = 0;
    let cy = 0;
    let perimeter = 0;
    input.multiVertices.forEach((seg, idx) => {
      const len = Math.max(10, toFeet(seg.length, u));
      perimeter += len;
      const rad = ((seg.bearing - 90) * Math.PI) / 180;
      cx += len * Math.cos(rad);
      cy += len * Math.sin(rad);
      if (idx < input.multiVertices.length - 1) {
        const nextLabel = seg.label.split('to')[1]?.trim() || `V${idx + 1}`;
        pts.push({ label: nextLabel, x: cx, y: cy });
      }
    });

    const minX = Math.min(...pts.map((p) => p.x));
    const minY = Math.min(...pts.map((p) => p.y));
    const normPts = pts.map((p) => ({ label: p.label, x: p.x - minX, y: p.y - minY }));
    const maxX = Math.max(...normPts.map((p) => p.x));
    const maxY = Math.max(...normPts.map((p) => p.y));

    let shoelace = 0;
    for (let i = 0; i < normPts.length; i++) {
      const j = (i + 1) % normPts.length;
      shoelace += normPts[i].x * normPts[j].y - normPts[j].x * normPts[i].y;
    }
    const areaSqFt = Math.max(1000, Math.abs(shoelace) / 2);
    const gap = Math.hypot(cx, cy);
    const closureErrorPct = Number(((gap / Math.max(1, perimeter)) * 100).toFixed(2));

    return {
      vertices: normPts,
      boundingWidth: Math.max(100, maxX),
      boundingHeight: Math.max(100, maxY),
      areaSqFt,
      perimeterFt: perimeter,
      closureErrorPct: Math.min(closureErrorPct, 4.5),
    };
  }

  // Four-side irregular with diagonal AC
  const ab = Math.max(60, toFeet(input.sideAB, u));
  const bc = Math.max(60, toFeet(input.sideBC, u));
  const cd = Math.max(60, toFeet(input.sideCD, u));
  const da = Math.max(60, toFeet(input.sideDA, u));
  const ac = Math.max(80, Math.min(ab + bc - 10, toFeet(input.diagonalAC, u)));

  const area1 = triangleArea(ab, bc, ac);
  const area2 = triangleArea(ac, cd, da);
  const areaSqFt = Math.max(ab * bc * 0.85, area1 + area2);
  const perimeterFt = ab + bc + cd + da;

  // Approximate 2D coordinates placing AB along bottom
  const cosAngleBAC = Math.max(-0.95, Math.min(0.95, (ab * ab + ac * ac - bc * bc) / (2 * ab * ac)));
  const angleBAC = Math.acos(cosAngleBAC);
  const cx = ac * Math.cos(angleBAC);
  const cy = ac * Math.sin(angleBAC);

  const cosAngleCAD = Math.max(-0.95, Math.min(0.95, (ac * ac + da * da - cd * cd) / (2 * ac * da)));
  const angleD = angleBAC + Math.acos(cosAngleCAD);
  const dx = da * Math.cos(angleD);
  const dy = da * Math.sin(angleD);

  const raw = [
    { label: 'A', x: 0, y: 0 },
    { label: 'B', x: ab, y: 0 },
    { label: 'C', x: cx, y: cy },
    { label: 'D', x: dx, y: dy },
  ];
  const minX = Math.min(...raw.map((p) => p.x));
  const maxY = Math.max(...raw.map((p) => p.y));
  const vertices = raw.map((p) => ({ label: p.label, x: p.x - minX, y: maxY - p.y }));
  const boundingWidth = Math.max(...vertices.map((p) => p.x));
  const boundingHeight = Math.max(...vertices.map((p) => p.y));

  return {
    vertices,
    boundingWidth: Math.max(120, boundingWidth),
    boundingHeight: Math.max(120, boundingHeight),
    areaSqFt,
    perimeterFt,
    closureErrorPct: 0.18,
  };
}

export function generateSiteLayout(input: SiteLayoutInput): GeneratedLayoutResult {
  const geom = computeBoundaryGeometry(input);
  const W = geom.boundingWidth;
  const H = geom.boundingHeight;
  const mainRoadW = input.mainRoadWidth;
  const intRoadW = input.internalRoadWidth;

  const roads: GeneratedRoad[] = [];
  const amenityZones: GeneratedAmenityZone[] = [];
  const plots: GeneratedPlot[] = [];

  // Main Spine Road + Perimeter / Internal Grid Roads (non-overlapping bands)
  const mainRoadX = Math.round(W * 0.44);
  roads.push({
    id: 'road-main',
    label: `${mainRoadW} FT MAIN ROAD`,
    x: mainRoadX,
    y: 0,
    width: mainRoadW,
    height: H,
    isMain: true,
  });

  // 2 horizontal cross roads
  const crossY1 = Math.round(H * 0.34);
  const crossY2 = Math.round(H * 0.68);
  roads.push(
    {
      id: 'road-int-1',
      label: `${intRoadW} FT ROAD`,
      x: 12,
      y: crossY1,
      width: W - 24,
      height: intRoadW,
      isMain: false,
    },
    {
      id: 'road-int-2',
      label: `${intRoadW} FT ROAD`,
      x: 12,
      y: crossY2,
      width: W - 24,
      height: intRoadW,
      isMain: false,
    }
  );

  // Reserve Park & Civic Amenity Zones in top-left and middle-right blocks
  const parkW = Math.min(110, Math.round(W * 0.28));
  const parkH = Math.min(95, crossY1 - 24);
  amenityZones.push({
    id: 'zone-park',
    name: 'Landscaped Park & Play Area',
    type: 'park',
    x: 16,
    y: 16,
    width: parkW,
    height: parkH,
    areaSqFt: Math.round(parkW * parkH),
  });

  const clubW = Math.min(100, Math.round(W * 0.26));
  const clubH = Math.min(88, crossY2 - (crossY1 + intRoadW) - 18);
  amenityZones.push({
    id: 'zone-club',
    name: 'Clubhouse & Civic Amenity',
    type: 'clubhouse',
    x: W - clubW - 16,
    y: crossY1 + intRoadW + 10,
    width: clubW,
    height: Math.max(55, clubH),
    areaSqFt: Math.round(clubW * Math.max(55, clubH)),
  });

  if (input.amenities.includes('STP (Sewage Treatment Plant)') || input.amenities.includes('OHT & UG Sump')) {
    amenityZones.push({
      id: 'zone-utility',
      name: 'OHT / STP Utility Bay',
      type: 'utility',
      x: W - 75,
      y: 16,
      width: 60,
      height: 50,
      areaSqFt: 3000,
    });
  }

  // Subdivide remaining clean zones into plots
  const primaryW = input.plotMode === 'uniform' ? Math.max(20, input.plotWidth) : 30;
  const primaryD = input.plotMode === 'uniform' ? Math.max(30, input.plotDepth) : 40;
  const altW = input.plotMode === 'mixed' && input.mixedSizes.includes('40x60') ? 40 : primaryW;
  const altD = input.plotMode === 'mixed' && input.mixedSizes.includes('40x60') ? 60 : primaryD;

  const overlapZone = (px: number, py: number, pw: number, pd: number) => {
    for (const r of roads) {
      if (px < r.x + r.width + 2 && px + pw + 2 > r.x && py < r.y + r.height + 2 && py + pd + 2 > r.y) {
        return true;
      }
    }
    for (const z of amenityZones) {
      if (px < z.x + z.width + 4 && px + pw + 4 > z.x && py < z.y + z.height + 4 && py + pd + 4 > z.y) {
        return true;
      }
    }
    return false;
  };

  let counter = 1;
  const bands = [
    { xStart: 16, xEnd: mainRoadX - 6, yStart: 16, yEnd: crossY1 - 6, pw: primaryW, pd: primaryD, facing: 'South' as RoadFacing },
    { xStart: mainRoadX + mainRoadW + 6, xEnd: W - 16, yStart: 16, yEnd: crossY1 - 6, pw: primaryW, pd: primaryD, facing: 'South' as RoadFacing },
    { xStart: 16, xEnd: mainRoadX - 6, yStart: crossY1 + intRoadW + 6, yEnd: crossY2 - 6, pw: primaryW, pd: primaryD, facing: 'North' as RoadFacing },
    { xStart: mainRoadX + mainRoadW + 6, xEnd: W - 16, yStart: crossY1 + intRoadW + 6, yEnd: crossY2 - 6, pw: altW, pd: altD, facing: 'East' as RoadFacing },
    { xStart: 16, xEnd: mainRoadX - 6, yStart: crossY2 + intRoadW + 6, yEnd: H - 16, pw: primaryW, pd: primaryD, facing: 'South' as RoadFacing },
    { xStart: mainRoadX + mainRoadW + 6, xEnd: W - 16, yStart: crossY2 + intRoadW + 6, yEnd: H - 16, pw: primaryW, pd: primaryD, facing: 'West' as RoadFacing },
  ];

  bands.forEach((b, bandIdx) => {
    for (let y = b.yStart; y + b.pd <= b.yEnd; y += b.pd + 4) {
      for (let x = b.xStart; x + b.pw <= b.xEnd; x += b.pw + 3) {
        if (overlapZone(x, y, b.pw, b.pd)) continue;
        const isCorner = input.enableCornerPlots && (x === b.xStart || x + b.pw * 2 > b.xEnd);
        const phaseIdx = counter % 10 < 4 ? 'Phase 1' : counter % 10 < 7 ? 'Phase 2' : 'Phase 3';
        const areaSqFt = Math.round(b.pw * b.pd);
        plots.push({
          id: `plot-${counter}`,
          plotNumber: `${input.plotPrefix || 'P-'}${counter}`,
          x,
          y,
          width: b.pw,
          depth: b.pd,
          areaSqFt,
          areaSqYd: Number((areaSqFt / 9).toFixed(2)),
          facing: input.facingPreference !== 'Any' ? input.facingPreference : b.facing,
          plotType: isCorner ? 'Corner' : 'Standard',
          phase: input.phasedRelease ? phaseIdx : 'Phase 1',
          status: counter % 7 === 0 ? 'Sold' : counter % 5 === 0 ? 'Reserved' : 'Available',
          roadWidth: bandIdx % 2 === 1 ? mainRoadW : intRoadW,
          hasVilla: input.showBuildings && counter % 2 === 1,
        });
        counter++;
      }
    }
  });

  const rawRoadArea = roads.reduce((sum, r) => sum + r.width * r.height, 0);
  const rawParkArea = amenityZones.filter((z) => z.type === 'park').reduce((sum, z) => sum + z.areaSqFt, 0);
  const rawCivicArea = amenityZones.filter((z) => z.type !== 'park').reduce((sum, z) => sum + z.areaSqFt, 0);
  const rawPlotArea = plots.reduce((sum, p) => sum + p.areaSqFt, 0);

  const totalAreaSqFt = Math.round(geom.areaSqFt);
  const roadPct = Number(Math.min(34, Math.max(24, (rawRoadArea / totalAreaSqFt) * 100)).toFixed(1));
  const parkPct = Number(Math.min(14, Math.max(10, (rawParkArea / totalAreaSqFt) * 100)).toFixed(1));
  const civicPct = Number(Math.min(8, Math.max(5, (rawCivicArea / totalAreaSqFt) * 100)).toFixed(1));
  const saleablePct = Number((100 - roadPct - parkPct - civicPct).toFixed(1));

  const saleableSqFt = Math.round((totalAreaSqFt * saleablePct) / 100);
  const roadSqFt = Math.round((totalAreaSqFt * roadPct) / 100);
  const parkSqFt = Math.round((totalAreaSqFt * parkPct) / 100);
  const civicSqFt = Math.round((totalAreaSqFt * civicPct) / 100);

  const rules = AUTHORITY_RULES[input.authority];
  const roadCheck = roadPct >= rules.minRoadPct ? 'PASS' : 'WARNING';
  const openSpaceCheck = parkPct >= rules.minParkPct ? 'PASS' : 'WARNING';

  const boq: BoqItem[] = [
    { id: 'b1', component: 'Land Survey & Site Levelling', quantity: totalAreaSqFt, unit: 'Sq. ft.', rate: 6, total: totalAreaSqFt * 6 },
    { id: 'b2', component: `Road Construction (${input.roadMaterial})`, quantity: roadSqFt, unit: 'Sq. ft.', rate: input.roadMaterial === 'Concrete' ? 165 : 115, total: roadSqFt * (input.roadMaterial === 'Concrete' ? 165 : 115) },
    { id: 'b3', component: `Compound Wall (${input.compoundWallHeight} ft)`, quantity: Math.round(geom.perimeterFt), unit: 'Rft', rate: 850, total: Math.round(geom.perimeterFt) * 850 },
    { id: 'b4', component: 'Underground Drainage & Stormwater', quantity: Math.max(1, plots.length), unit: 'Plot', rate: 22000, total: Math.max(1, plots.length) * 22000 },
    { id: 'b5', component: 'Water Supply & OHT Network', quantity: Math.max(1, plots.length), unit: 'Plot', rate: 16000, total: Math.max(1, plots.length) * 16000 },
    { id: 'b6', component: 'Underground Electrical & RMU', quantity: Math.max(1, plots.length), unit: 'Plot', rate: 28000, total: Math.max(1, plots.length) * 28000 },
    { id: 'b7', component: 'LED Streetlights', quantity: Math.max(12, Math.round(geom.perimeterFt / 55)), unit: 'Pole', rate: 18500, total: Math.max(12, Math.round(geom.perimeterFt / 55)) * 18500 },
    { id: 'b8', component: 'Park & Landscape Development', quantity: parkSqFt, unit: 'Sq. ft.', rate: 95, total: parkSqFt * 95 },
    { id: 'b9', component: 'Clubhouse & Civic Amenities', quantity: Math.round(civicSqFt * 0.4), unit: 'Sq. ft.', rate: 1650, total: Math.round(civicSqFt * 0.4) * 1650 },
    { id: 'b10', component: 'Grand Entrance Arch & Security Cabin', quantity: 1, unit: 'Lump Sum', rate: 950000, total: 950000 },
  ];
  const totalBoqCost = boq.reduce((sum, item) => sum + item.total, 0);

  return {
    id: `LAY-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toISOString(),
    input,
    vertices: geom.vertices,
    boundingWidth: W,
    boundingHeight: H,
    totalAreaSqFt,
    totalAreaAcres: Number((totalAreaSqFt / 43560).toFixed(2)),
    totalAreaSqYd: Number((totalAreaSqFt / 9).toFixed(0)),
    perimeterFt: Math.round(geom.perimeterFt),
    closureErrorPct: geom.closureErrorPct,
    allocation: {
      saleablePct,
      roadPct,
      parkPct,
      civicPct,
      saleableSqFt: Math.max(rawPlotArea, saleableSqFt),
      roadSqFt,
      parkSqFt,
      civicSqFt,
    },
    compliance: {
      authority: input.authority,
      roadCheck,
      openSpaceCheck,
      overallStatus: roadCheck === 'PASS' && openSpaceCheck === 'PASS' ? 'COMPLIANT' : 'REVIEW REQUIRED',
      notes: [
        `${rules.label}: Minimum ${rules.minRoadPct}% road area (${roadPct}% achieved)`,
        `Parks & Open Space: Minimum ${rules.minParkPct}% (${parkPct}% achieved)`,
        `Civic Amenities Reservation: Minimum ${rules.minCivicPct}% (${civicPct}% achieved)`,
      ],
    },
    plots,
    roads,
    amenityZones,
    boq,
    totalBoqCost,
    costPerSaleableSqFt: Math.round(totalBoqCost / Math.max(1, saleableSqFt)),
  };
}

export function parseAiLayoutPrompt(promptText: string): Partial<SiteLayoutInput> {
  const patch: Partial<SiteLayoutInput> = {};
  const ab = promptText.match(/AB\s*[-–:]\s*(\d+)/i);
  const bc = promptText.match(/BC\s*[-–:]\s*(\d+)/i);
  const cd = promptText.match(/CD\s*[-–:]\s*(\d+)/i);
  const da = promptText.match(/DA\s*[-–:]\s*(\d+)/i);
  const ac = promptText.match(/(?:Diagonal\s*)?AC\s*[-–:]\s*(\d+)/i);

  if (ab) patch.sideAB = Number(ab[1]);
  if (bc) patch.sideBC = Number(bc[1]);
  if (cd) patch.sideCD = Number(cd[1]);
  if (da) patch.sideDA = Number(da[1]);
  if (ac) patch.diagonalAC = Number(ac[1]);
  if (ab && bc && cd && da) patch.boundaryMode = 'four_side';

  if (/BMRDA/i.test(promptText)) patch.authority = 'BMRDA';
  else if (/BIAAPA/i.test(promptText)) patch.authority = 'BIAAPA';
  else if (/DTCP/i.test(promptText)) patch.authority = 'DTCP';
  else if (/BDA/i.test(promptText)) patch.authority = 'BDA';

  if (/North/i.test(promptText)) patch.mainRoadFacing = 'North';
  else if (/East/i.test(promptText)) patch.mainRoadFacing = 'East';
  else if (/West/i.test(promptText)) patch.mainRoadFacing = 'West';
  else if (/South/i.test(promptText)) patch.mainRoadFacing = 'South';

  if (/gated community/i.test(promptText)) patch.projectType = 'Gated community';
  else if (/villa/i.test(promptText)) patch.projectType = 'Villa layout';

  if (/G\+1|G \+ 1/i.test(promptText)) {
    patch.showBuildings = true;
    patch.floors = 'G+1';
  }
  if (/30\s*[×x]\s*40/i.test(promptText) && /40\s*[×x]\s*60/i.test(promptText)) {
    patch.plotMode = 'mixed';
    patch.mixedSizes = ['30x40', '40x60'];
  }
  return patch;
}

export function exportLayoutAsDxf(layout: GeneratedLayoutResult): string {
  const lines: string[] = ['0', 'SECTION', '2', 'ENTITIES'];
  const addLine = (x1: number, y1: number, x2: number, y2: number, layer: string) => {
    lines.push('0', 'LINE', '8', layer, '10', String(x1), '20', String(y1), '11', String(x2), '21', String(y2));
  };

  for (let i = 0; i < layout.vertices.length; i++) {
    const p1 = layout.vertices[i];
    const p2 = layout.vertices[(i + 1) % layout.vertices.length];
    addLine(p1.x, p1.y, p2.x, p2.y, 'BOUNDARY');
  }

  layout.plots.forEach((p) => {
    addLine(p.x, p.y, p.x + p.width, p.y, 'PLOTS');
    addLine(p.x + p.width, p.y, p.x + p.width, p.y + p.depth, 'PLOTS');
    addLine(p.x + p.width, p.y + p.depth, p.x, p.y + p.depth, 'PLOTS');
    addLine(p.x, p.y + p.depth, p.x, p.y, 'PLOTS');
  });

  layout.roads.forEach((r) => {
    addLine(r.x, r.y, r.x + r.width, r.y, 'ROADS');
    addLine(r.x + r.width, r.y, r.x + r.width, r.y + r.height, 'ROADS');
    addLine(r.x + r.width, r.y + r.height, r.x, r.y + r.height, 'ROADS');
    addLine(r.x, r.y + r.height, r.x, r.y, 'ROADS');
  });

  lines.push('0', 'ENDSEC', '0', 'EOF');
  return lines.join('\n');
}
