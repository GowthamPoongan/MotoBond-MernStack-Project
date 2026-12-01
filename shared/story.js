export const story = {
  stages: [
    { title: 'Heat', line: 'When the temperature climbs.', detail: 'Select a tape for the actual service temperature, whether the joint sits near a hot assembly or passes through a paint process.', color: '#f6dfc8', ink: '#8d4b1f', code: 'HEAT' },
    { title: 'Cold', line: 'Through the freeze.', detail: 'Check low-temperature flexibility and bond performance for winter service. Application temperature can differ from operating temperature.', color: '#d9edff', ink: '#275785', code: 'COLD' },
    { title: 'Vibration', line: 'When the road won’t sit still.', detail: 'Conformable materials can distribute loads at trim joints. Harness wraps can also help damp rattles in doors and dashboards.', color: '#dfefde', ink: '#326542', code: 'VIBRATION' },
    { title: 'Moisture', line: 'Keep the weather outside.', detail: 'Use a suitable sealing tape at seams and gaps where moisture, dust, or air could pass through.', color: '#d9f1f4', ink: '#216273', code: 'MOISTURE' },
    { title: 'Chemicals', line: 'Check what touches the bond.', detail: 'Specify resistance to the actual fluids, cleaners, or solvents the part encounters in assembly and service.', color: '#e9e4f8', ink: '#5d4981', code: 'CHEMICALS' },
    { title: 'UV exposure', line: 'Out in the open.', detail: 'For exposed trim and graphics, check the tape and its backing for suitability under sunlight and weathering.', color: '#f8edce', ink: '#775b1f', code: 'UV EXPOSURE' }
  ],
  products: [
    { title: 'Double-sided acrylic foam tape', use: 'Exterior emblems, mouldings, spoilers and interior trim.', color: '#dff2ff', code: 'BOND' },
    { title: 'Wire harness tape', use: 'Bundle wiring and help reduce abrasion and rattles behind panels.', color: '#e2f4e5', code: 'WRAP' },
    { title: 'Automotive masking tape', use: 'Define paint edges and protect adjoining surfaces during painting and curing.', color: '#fff0da', code: 'MASK' },
    { title: 'Sealing & damping tapes', use: 'Seal gaps and help reduce noise or vibration with suitable butyl and foam constructions.', color: '#e9eeff', code: 'SEAL' },
    { title: 'Surface protection films', use: 'Temporarily protect paint, glass and brightwork during assembly and transport.', color: '#dcf4f2', code: 'PROTECT' }
  ],
  benefits: [
    { title: 'Less hardware', detail: 'Compatible bonded joints can replace some mechanical fasteners.' },
    { title: 'Cleaner finishes', detail: 'Concealed bonds can leave visible surfaces free of fastener heads.' },
    { title: 'Distributed stress', detail: 'A continuous bond can spread loads across a wider surface area.' }
  ],
  evidence: [
    { value: '−40 to 120 °C', label: 'Operating range on the part', product: '3M GT6000 acrylic foam series', href: 'https://www.3m.com/3M/en_US/p/d/b40065720/' },
    { value: '105 °C · 3,000 h', label: 'Temperature exposure rating', product: 'tesa 4173 PV2 harness tape', href: 'https://www.tesa.com/en-sg/industry/tesa-4173-pv2.html' }
  ]
};

