import type { HouseholdProfile, SmogPlan } from '../types/air';

export interface CityPreset {
  profile: HouseholdProfile;
  plan: SmogPlan;
}

export const CITY_PRESETS: Record<string, CityPreset> = {
  'Delhi NCR': {
    profile: {
      city: 'Delhi NCR',
      aqi: 332,
      pm25: 282.5,
      householdType: 'Parents & Young Kids',
      householdSize: 4,
      commuteMode: 'Car / SUV',
      heatingSource: 'Space Heaters',
      sensitivity: 'Young Infants / Seniors',
      lifestyleNotes: 'School drop-off at 7:45 AM; ground-floor apartment near main road.',
    },
    plan: {
      city: 'Delhi NCR',
      generatedAt: 'Preset Winter Inversion Plan',
      source: 'preset',
      cityBrief:
        'Cold morning thermal inversions trap PM2.5 near street level until midday. Prioritizing sealed indoor filtration between 6:00 AM and 11:30 AM and shifting short car trips to metro or carpool cuts both family lung exposure and neighborhood NOx.',
      ventilationWindow: '13:30 – 15:15',
      ventilationRationale:
        'Afternoon solar warming lifts the boundary layer, typically dropping street-level PM2.5 by 35–45% compared to dawn.',
      routines: [
        {
          id: 'r-morning-seal',
          timeBlock: 'Morning',
          category: 'Indoor Air',
          title: 'Delay dawn ventilation & run bedroom filtration',
          action:
            'Keep exterior windows latched until 13:30 and run your bedroom purifier or DIY MERV-13 box on medium speed before kids wake up.',
          directImpactExplanation:
            'Morning inversion concentrates soot close to ground floors. Delaying window opening avoids drawing peak 300+ AQI plumes indoors, cutting child inhalation by ~48% before school.',
          co2SavedKgPerDay: 0.2,
          pm25AvoidedGramsPerDay: 0.1,
          indoorPm25ReductionPct: 38,
        },
        {
          id: 'r-morning-school',
          timeBlock: 'Morning',
          category: 'Commute',
          title: 'Switch solo school run to 3-family carpool or Metro',
          action:
            'Coordinate with two nearby families for alternating school runs or take the Metro feeder for trips under 6 km, with N95/FFP2 masks during platform walks.',
          directImpactExplanation:
            'Eliminates two cold-start petrol/diesel idling cycles at school gates—cold engines emit up to 4x more unburned hydrocarbons and ultrafine particulates.',
          co2SavedKgPerDay: 2.8,
          pm25AvoidedGramsPerDay: 1.9,
          indoorPm25ReductionPct: 0,
        },
        {
          id: 'r-midday-flush',
          timeBlock: 'Midday',
          category: 'Outdoor Timing',
          title: '15-minute cross-ventilation & outdoor errand window',
          action:
            'Open opposite windows briefly between 13:30 and 15:15 to flush indoor CO2, then close and resume filtration before evening traffic builds.',
          directImpactExplanation:
            'Replaces stale indoor CO2 (which causes afternoon fatigue) during the lowest particulate window of the day without requiring mechanical heating.',
          co2SavedKgPerDay: 0.4,
          pm25AvoidedGramsPerDay: 0.1,
          indoorPm25ReductionPct: 14,
        },
        {
          id: 'r-midday-mop',
          timeBlock: 'Midday',
          category: 'Indoor Air',
          title: 'Wet-mop floors instead of dry sweeping',
          action:
            'Use a damp microfiber mop on tile and wood floors once daily instead of a dry broom or unsealed vacuum.',
          directImpactExplanation:
            'Settled winter smog dust contains heavy metals and black carbon. Dry sweeping resuspends 0.5–2.5 micron particles back into child breathing height (under 1 meter).',
          co2SavedKgPerDay: 0.0,
          pm25AvoidedGramsPerDay: 0.2,
          indoorPm25ReductionPct: 19,
        },
        {
          id: 'r-evening-cook',
          timeBlock: 'Evening',
          category: 'Energy',
          title: 'Lid-on induction cooking & kitchen exhaust isolation',
          action:
            'Close the kitchen door, run the chimney/exhaust fan on medium, and use pressure cookers or covered electric kettles for evening meals.',
          directImpactExplanation:
            'High-heat oil tempering without exhaust spikes indoor PM2.5 above 400 ug/m3 within 10 minutes. Lids and electric kettles trim gas/fuel burn by 35%.',
          co2SavedKgPerDay: 0.9,
          pm25AvoidedGramsPerDay: 0.7,
          indoorPm25ReductionPct: 26,
        },
        {
          id: 'r-evening-heat',
          timeBlock: 'Evening',
          category: 'Energy',
          title: 'Layer thermal curtains & drop heater runtime by 2 hours',
          action:
            'Draw heavy curtains at dusk, place rolled towel draft-stoppers at door sills, and rely on heated blankets or warm layers instead of continuous room heaters.',
          directImpactExplanation:
            'Draft sealing retains passive daytime warmth and cuts peak winter grid demand—often supplied by coal peaker plants during cold snaps.',
          co2SavedKgPerDay: 1.6,
          pm25AvoidedGramsPerDay: 0.8,
          indoorPm25ReductionPct: 12,
        },
      ],
      iaqHacks: [
        {
          id: 'h-corsi-cube',
          title: 'DIY Corsi-Rosenthal MERV-13 Filter Cube',
          costTier: 'DIY',
          roomFocus: 'Main Living Room',
          steps:
            'Tape four 20x20x1 MERV-13 pleated furnace filters into a square cube (arrows pointing inward), seal the bottom with cardboard, and tape a 20-inch box fan on top blowing upward.',
          scienceMechanism:
            'Delivers 450–600 CFM of clean air delivery rate (CADR)—matching commercial purifiers costing 5x more—and captures 85%+ of winter PM2.5 soot per pass.',
          indoorPm25ReductionPct: 58,
          co2SavedKgPerDay: 0.1,
          pm25AvoidedGramsPerDay: 0.2,
        },
        {
          id: 'h-door-seals',
          title: 'Door-Sweep & Window Gasket Draft Sealing',
          costTier: 'Low Cost',
          roomFocus: 'Children Bedrooms',
          steps:
            'Apply self-adhesive EPDM foam tape around loose window sashes and attach rubber door sweeps to balcony doors and the main entry.',
          scienceMechanism:
            'Reduces uncontrolled air-changes-per-hour (ACH) of polluted outdoor air by up to 40%, allowing existing filters to keep indoor PM2.5 below WHO 24-hour limits.',
          indoorPm25ReductionPct: 32,
          co2SavedKgPerDay: 0.7,
          pm25AvoidedGramsPerDay: 0.3,
        },
        {
          id: 'h-zero-incense',
          title: 'Zero Indoor Combustion & Candle Swap',
          costTier: 'Free',
          roomFocus: 'Whole Home',
          steps:
            'Pause incense sticks, scented paraffin candles, and mosquito coils on high-AQI days; use essential oil steam bowls or electric diffusers instead.',
          scienceMechanism:
            'A single burning incense stick indoors releases ~45 mg of PM2.5—more than four cigarettes—multiplying trapped winter smog toxins.',
          indoorPm25ReductionPct: 24,
          co2SavedKgPerDay: 0.1,
          pm25AvoidedGramsPerDay: 0.5,
        },
        {
          id: 'h-shoe-entry',
          title: 'Entryway Shoe-Off & Damp Mat Zone',
          costTier: 'Free',
          roomFocus: 'Entryway',
          steps:
            'Keep outdoor shoes and jackets on a covered porch or sealed entryway bin and wipe pet paws with a damp cloth after walks.',
          scienceMechanism:
            'Prevents tracked-in brake-wear dust, tire rubber, and polycyclic aromatic hydrocarbons (PAHs) from embedding in living room rugs.',
          indoorPm25ReductionPct: 15,
          co2SavedKgPerDay: 0,
          pm25AvoidedGramsPerDay: 0.1,
        },
      ],
      swaps: [
        {
          id: 's-carpool-metro',
          domain: 'Mobility',
          currentHabit: 'Solo 14 km round-trip car commute in stop-and-go winter traffic',
          sustainableAlternative: 'Metro / Rail + Last-Mile Shared E-Rickshaw 4 days/week',
          directImpactExplanation:
            'Stop-and-go idling doubles per-kilometer brake dust and tailpipe NOx, which reacts in winter fog to form secondary nitrate aerosols.',
          co2SavedKgPerDay: 3.1,
          pm25AvoidedGramsPerDay: 2.2,
          indoorPm25ReductionPct: 0,
          monthlySavingsLabel: '$68 / mo fuel saved',
        },
        {
          id: 's-induction-kettle',
          domain: 'Home Heat & Cooking',
          currentHabit: 'Boiling water & slow-simmering meals on open LPG/gas burner',
          sustainableAlternative: 'Electric induction + insulated thermal flask batching',
          directImpactExplanation:
            'Eliminates indoor nitrogen dioxide (NO2) spikes linked to childhood asthma exacerbations while cutting cooking heat loss by 45%.',
          co2SavedKgPerDay: 1.1,
          pm25AvoidedGramsPerDay: 0.6,
          indoorPm25ReductionPct: 22,
          monthlySavingsLabel: '$14 / mo energy saved',
        },
        {
          id: 's-leaf-compost',
          domain: 'Waste & Community',
          currentHabit: 'Neighborhood dry leaf & garden trimmings swept to roadside piles',
          sustainableAlternative: 'Dedicated corner compost bin or municipal mulch drop-off',
          directImpactExplanation:
            'Roadside leaf piles are frequently set alight on cold mornings; smoldering wet leaves emit 15x more PM2.5 per kg than dry wood.',
          co2SavedKgPerDay: 1.4,
          pm25AvoidedGramsPerDay: 4.5,
          indoorPm25ReductionPct: 8,
          monthlySavingsLabel: 'Zero-smoke block impact',
        },
      ],
      communityActions: [
        {
          id: 'c-school-idle',
          title: 'School Gate Engine-Off Zone',
          participantsTarget: '12–20 carpool families',
          description:
            'Ask your school parent group to adopt a 3-minute turn-off-engine rule while waiting at pickup zones between 14:00 and 15:30.',
          neighborhoodImpact:
            'Cuts localized curb-level PM2.5 and diesel fumes at child lung height by up to 30% during pickup.',
        },
        {
          id: 'c-filter-co-op',
          title: 'Bulk MERV-13 Filter Co-Op Order',
          participantsTarget: '8 households on your street',
          description:
            'Pool a wholesale order of pleated MERV-13 filters and window sealing tape for elderly neighbors and ground-floor renters.',
          neighborhoodImpact:
            'Lowers the per-home cost of building a DIY air purifier by 40% so vulnerable households stay protected.',
        },
        {
          id: 'c-zero-burn',
          title: 'Winter Zero-Burning Watch',
          participantsTarget: 'Building & RWA committee',
          description:
            'Provide security guards with electric warmers and insulated flasks instead of nighttime wood/cardboard fires.',
          neighborhoodImpact:
            'Prevents overnight localized smoke plumes that drift directly into apartment bedroom vents.',
        },
      ],
      shareablePledgeText:
        'Our household is joining the Winter ClearAir Routine in Delhi NCR: shifting short car trips to shared carpool/metro, keeping windows sealed during morning inversions (opening briefly 13:30–15:15), and helping neighbors build low-cost MERV-13 air filters. Small daily swaps cut our winter PM2.5 exposure and neighborhood emissions together.',
    },
  },
  'Salt Lake City': {
    profile: {
      city: 'Salt Lake City',
      aqi: 168,
      pm25: 88.2,
      householdType: 'School-Age Family',
      householdSize: 4,
      commuteMode: 'Car / SUV',
      heatingSource: 'Natural Gas',
      sensitivity: 'Asthma / Respiratory',
      lifestyleNotes: 'Valley inversion week; two school kids with winter sports.',
    },
    plan: {
      city: 'Salt Lake City',
      generatedAt: 'Preset Valley Inversion Plan',
      source: 'preset',
      cityBrief:
        'Cold high-pressure air over the Wasatch basin traps valley emissions under a low lid. Reducing cold-start vehicle trips, skipping wood-burning fireplaces, and keeping indoor air scrubbed with MERV-13 HVAC filters protects respiratory health until the next storm front.',
      ventilationWindow: '14:00 – 15:30',
      ventilationRationale:
        'Mid-afternoon sun creates minor vertical mixing on valley slopes before evening commute stagnation sets in.',
      routines: [
        {
          id: 'slc-r1',
          timeBlock: 'Morning',
          category: 'Indoor Air',
          title: 'Set HVAC fan to Circulate with MERV-13 filter',
          action:
            'Verify furnace filter is MERV-13 (not fiberglass) and run fan circulation 20 minutes per hour during morning inversion.',
          directImpactExplanation:
            'Turns existing central ductwork into a whole-home particle scrubber, reducing fine ammonium nitrate haze indoors by ~44%.',
          co2SavedKgPerDay: 0.3,
          pm25AvoidedGramsPerDay: 0.2,
          indoorPm25ReductionPct: 44,
        },
        {
          id: 'slc-r2',
          timeBlock: 'Morning',
          category: 'Commute',
          title: 'Trip-chain errands & ride TRAX for downtown work',
          action:
            'Combine school drop-off with grocery stops on a single warm-engine loop or transfer at a TRAX park-and-ride.',
          directImpactExplanation:
            'Prevents multiple cold-start catalytic converter cycles, which generate the majority of valley VOCs that bake into winter PM2.5.',
          co2SavedKgPerDay: 3.4,
          pm25AvoidedGramsPerDay: 1.5,
          indoorPm25ReductionPct: 0,
        },
        {
          id: 'slc-r3',
          timeBlock: 'Midday',
          category: 'Outdoor Timing',
          title: 'Move youth sports practice to indoor gym on red days',
          action:
            'Coordinate with coaches to shift vigorous cardio indoors when AQI exceeds 150; allow brief light recess only in early afternoon.',
          directImpactExplanation:
            'Heavy exercise increases minute ventilation 6–10x, pulling fine particulates deep into pediatric bronchioles.',
          co2SavedKgPerDay: 0,
          pm25AvoidedGramsPerDay: 0.1,
          indoorPm25ReductionPct: 15,
        },
        {
          id: 'slc-r4',
          timeBlock: 'Evening',
          category: 'Energy',
          title: 'Keep wood fireplace completely unlit & close flue damper',
          action:
            'Confirm fireplace damper is sealed shut so cold downdrafts do not pull neighborhood smoke down the chimney.',
          directImpactExplanation:
            'One evening of recreational wood burning emits as much PM2.5 as driving a modern passenger car 2,500+ miles.',
          co2SavedKgPerDay: 2.1,
          pm25AvoidedGramsPerDay: 14.0,
          indoorPm25ReductionPct: 22,
        },
      ],
      iaqHacks: [
        {
          id: 'slc-h1',
          title: 'HVAC MERV-13 Upgrade + Seal Return Ducts',
          costTier: 'Low Cost',
          roomFocus: 'Whole House',
          steps:
            'Swap basic MERV-8 furnace filters for pleated MERV-13 (check blower compatibility) and tape leaky basement return seams with foil tape.',
          scienceMechanism:
            'Foil-taping return plenums stops dusty crawlspace air from bypassing the filter and pressurizes rooms slightly against outdoor leaks.',
          indoorPm25ReductionPct: 52,
          co2SavedKgPerDay: 0.4,
          pm25AvoidedGramsPerDay: 0.3,
        },
        {
          id: 'slc-h2',
          title: 'Range Hood Capture Discipline',
          costTier: 'Free',
          roomFocus: 'Kitchen',
          steps:
            'Cook on back burners and turn on the exterior-vented range hood 5 minutes before searing or baking.',
          scienceMechanism:
            'Back burners sit directly under the capture plume, preventing gas NO2 and cooking aerosols from drifting into bedrooms.',
          indoorPm25ReductionPct: 24,
          co2SavedKgPerDay: 0.1,
          pm25AvoidedGramsPerDay: 0.4,
        },
      ],
      swaps: [
        {
          id: 'slc-s1',
          domain: 'Mobility',
          currentHabit: 'Idling car 10 minutes in driveway to defrost windshield',
          sustainableAlternative: 'Windshield frost cover + 30-second gentle drive warm-up',
          directImpactExplanation:
            'Engines warm 2x faster under light driving than idling; eliminating 10-minute morning idles cuts neighborhood cold-start PM.',
          co2SavedKgPerDay: 1.3,
          pm25AvoidedGramsPerDay: 0.9,
          indoorPm25ReductionPct: 0,
          monthlySavingsLabel: '$24 / mo fuel saved',
        },
        {
          id: 'slc-s2',
          domain: 'Home Heat & Cooking',
          currentHabit: 'Uncontrolled 72°F indoor thermostat all night',
          sustainableAlternative: 'Programmable 64°F night setback + thermal sleepwear',
          directImpactExplanation:
            'Reduces natural gas furnace NOx exhaust entering the valley inversion basin overnight.',
          co2SavedKgPerDay: 2.2,
          pm25AvoidedGramsPerDay: 0.6,
          indoorPm25ReductionPct: 6,
          monthlySavingsLabel: '$32 / mo gas saved',
        },
      ],
      communityActions: [
        {
          id: 'slc-c1',
          title: 'PTA Idle-Free Carpool Pledge',
          participantsTarget: '25 school families',
          description: 'Distribute windshield frost covers and set up shared morning walk-train routes.',
          neighborhoodImpact: 'Cuts school-zone morning PM spikes during inversion alerts.',
        },
      ],
      shareablePledgeText:
        'Our family is cutting winter inversion emissions in Salt Lake City: no fireplace burning, no driveway idling, MERV-13 indoor filtration, and chained errands / TRAX transit during Red Air Days.',
    },
  },
  Milan: {
    profile: {
      city: 'Milan',
      aqi: 142,
      pm25: 52.1,
      householdType: 'Multi-Gen with Seniors',
      householdSize: 3,
      commuteMode: 'Public Transit',
      heatingSource: 'Natural Gas',
      sensitivity: 'Young Infants / Seniors',
      lifestyleNotes: 'Po Valley winter stagnation; caring for elderly parent.',
    },
    plan: {
      city: 'Milan',
      generatedAt: 'Preset Po Valley Plan',
      source: 'preset',
      cityBrief:
        'High humidity and stagnant Po Valley winds raise secondary particulate formation. Keeping senior bedrooms sealed during evening traffic peaks and avoiding pellet/wood stoves keeps indoor exposure low while transit habits keep district emissions down.',
      ventilationWindow: '12:30 – 14:30',
      ventilationRationale:
        'Solar heating briefly disperses surface fog and lowers afternoon street-canyon concentrations.',
      routines: [
        {
          id: 'mil-r1',
          timeBlock: 'Morning',
          category: 'Outdoor Timing',
          title: 'Shift senior morning walks to 13:00–14:30',
          action:
            'Reschedule morning errands and park walks for elderly relatives from 08:30 to early afternoon when street-canyon NO2 drops.',
          directImpactExplanation:
            'Avoids peak commuter diesel and cold-boiler plumes trapped under morning valley fog.',
          co2SavedKgPerDay: 0.2,
          pm25AvoidedGramsPerDay: 0.1,
          indoorPm25ReductionPct: 28,
        },
        {
          id: 'mil-r2',
          timeBlock: 'Midday',
          category: 'Indoor Air',
          title: 'Targeted 10-minute shock ventilation at 13:00',
          action:
            'Open windows wide for 10 minutes rather than leaving tilt-windows cracked all day, then seal and run HEPA purifier.',
          directImpactExplanation:
            'Shock ventilation refreshes oxygen rapidly without chilling interior walls or letting evening smog seep in continuously.',
          co2SavedKgPerDay: 0.8,
          pm25AvoidedGramsPerDay: 0.2,
          indoorPm25ReductionPct: 24,
        },
        {
          id: 'mil-r3',
          timeBlock: 'Evening',
          category: 'Energy',
          title: 'Lower radiator setpoint to 19°C and bleed radiators',
          action:
            'Bleed trapped air from hydronic radiators and keep living spaces at 19°C rather than 22°C.',
          directImpactExplanation:
            'Every 1°C reduction trims household heating gas burn and boiler NOx emissions by ~7%.',
          co2SavedKgPerDay: 1.9,
          pm25AvoidedGramsPerDay: 0.5,
          indoorPm25ReductionPct: 8,
        },
      ],
      iaqHacks: [
        {
          id: 'mil-h1',
          title: 'Bedroom HEPA Zone + Under-Door Draft Guard',
          costTier: 'Low Cost',
          roomFocus: 'Senior Bedroom',
          steps:
            'Place a quiet HEPA purifier 1.5 meters from the bed on sleep mode and seal hallway door gaps.',
          scienceMechanism:
            'Maintains a low-particulate microclimate for 8+ overnight hours, easing cardiovascular strain for seniors.',
          indoorPm25ReductionPct: 55,
          co2SavedKgPerDay: 0.1,
          pm25AvoidedGramsPerDay: 0.2,
        },
      ],
      swaps: [
        {
          id: 'mil-s1',
          domain: 'Home Heat & Cooking',
          currentHabit: 'Supplementing apartment warmth with decorative wood/pellet burner',
          sustainableAlternative: 'Radiator reflector panels + electric throw blankets',
          directImpactExplanation:
            'Biomass burning accounts for over 40% of Po Valley winter primary PM2.5; removing indoor combustion protects the entire courtyard block.',
          co2SavedKgPerDay: 2.0,
          pm25AvoidedGramsPerDay: 11.5,
          indoorPm25ReductionPct: 30,
          monthlySavingsLabel: '$40 / mo fuel saved',
        },
      ],
      communityActions: [
        {
          id: 'mil-c1',
          title: 'Condominio Courtyard Boiler Tune-Up',
          participantsTarget: 'Building residents assembly',
          description:
            'Request winter combustion efficiency check and 19°C cap on shared building heating.',
          neighborhoodImpact: 'Cuts building-wide NOx and gas costs by 10–15%.',
        },
      ],
      shareablePledgeText:
        'Joining ClearAir in Milan: shock-ventilating only at midday (12:30–14:30), capping indoor heating at 19°C, and keeping transit & zero-biomass habits active all winter.',
    },
  },
};
