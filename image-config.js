// Put your photos in the images folder, then change the filenames below.
// Keep the quotes. JPG, PNG, WebP and SVG all work. No server is needed.
window.portfolioImages = {
  // Project 05. Base drawings for both the exploded stack and the close-up.
  floorStills: {
    roof: 'hostel-axo/roof.webp',
    third: 'hostel-axo/third.png',
    second: 'hostel-axo/second.png',
    first: 'hostel-axo/first.png',
    ground: 'hostel-axo/ground.png',
    basement: 'hostel-axo/basement.png'
  },
  // Optional overlay. Click Play video to play once. Blank keeps the still.
  floorMedia: {
    roof: '',
    third: 'images/floors/third.mp4',
    second: 'images/floors/second.mp4',
    first: 'images/floors/first.mp4',
    ground: 'images/floors/ground.mp4',
    basement: 'images/floors/basement.mp4'
  },
  analytics: {
    arrivalUpdates: true, // Send a separate message when a new tab visit starts (not every page reload).
    privacyFadeScreens: 0.6, // Fade out over this many screen heights of scrolling from the top.
    sectionUpdates: true,
    sectionDwellSeconds: 2, // Section must occupy the screen centre for this long.
    sectionCooldownSeconds: 10, // Minimum gap between section messages; latest section wins.
    enabled: true,
    endpoint: 'https://portfolio-events.bilgicoz.workers.dev/events',
    reportSeconds: 60, // Minimum 30 seconds between periodic summaries.
    idleSeconds: 60, // Stop counting active time after this many seconds without interaction.
    visitorIdDays: 30, // Remember this consenting browser for up to this many days (1–365).
    title: 'Can I collect analytics data?',
    shortNotice: 'Allow shares activity and your IP with a private Discord channel. Anonymize sends activity without identifiers.',
    notice: 'Allow: your IP address is sent to my private Discord channel along with pages, areas, active time, scroll depth, clicks, approximate country and device, with a random browser ID saved for {days} days to recognise returns. Anonymize: area and usage reports without IP addresses, visitor IDs, country or device; returning visits cannot be linked. Reports pass through Cloudflare to a private Discord channel. Cloudflare still processes connection IPs in both modes. Preferences use local storage, not cookies. Declining does not affect the site.',
    allowText: 'Allow',
    anonymizeText: 'Anonymize',
    detailsText: 'More details',
    declineText: 'Deny completely',
    settingsText: 'Privacy settings',
    savedText: 'You can change your choice here at any time. Stopping collection does not delete reports already sent.',
  },
  // Project menu welcome strip. Sizes/offsets in pixels; durations in seconds (higher = slower).
  welcomeStrip: {
    text: 'welcome to my portfolio, pick a project to proceed. or just scroll.',
    fontSize: 19,
    topOffset: 82,
    loopDuration: 32,
    entranceDuration: 0.7,
    entranceDelay: 0.1
  },
  projectMenuAnimation: {
    // Project baseline distance from the bottom of its panel, in percent.
    bottomOffset: 10,
    // Scroll distance in screen heights for the full entrance. Higher = slower reveal.
    scrollRevealDistance: 0.65,
    lineDuration: 3,
    cardDuration: 1.7,
    firstCardDelay: 0.15,
    cardStagger: 0.5,
    buttonDuration: 1.4,
    buttonDelay: 2
  },
  // Opening name size as a percentage of screen width. Previously 4.5; smaller numbers = smaller text.
  nameFontSize: 4.2,
  // PDFs open in a new browser tab; each card also has a separate download link.
  downloads: { portfolio: 'images/OzgunEgeBilgic_portfolio.pdf', cv: 'images/OzgunEgeBilgic-CV2026 21.10.pdf' },
  // Clickable topics in the Meet the designer section. Edit the text freely.
  designerTopics: [
    { label: 'Interior design', title: 'Spaces to experience.', text: 'I enjoy exploring how different spaces impact the experience and integrating these experiences back into design. I like creating stories within the interior and shaping user experience.' },
    { label: 'Game design', title: 'Another kind of space.', text: 'Alongside my academic projects, I have gained experience in both interior and exterior design through my work on game projects. My practice moves between physical and digital environments.' },
    { label: 'Cinema', title: 'Space, seen through a frame.', text: 'Cinema offers another way to think about space: through framing, light, movement, and atmosphere. I am interested in how these elements shape a story and how a place feels.' }
  ],
  // Vertical image speed: 1 = current, 0.5 = half speed, 2 = double, 0 = paused.
  stripScrollSpeed: 0.7,
  // Opening rolling images: true = black and white, false = original colors.
  stripBlackAndWhite: true,
  // Strength when enabled: 0 = full color, 0.5 = half, 1 = fully black and white.
  stripBlackAndWhiteStrength: 0.4,
  // One array per vertical project strip, left to right. Edit images inside each group.
  strips: [
    // Project 1 — 4 images
    [
      'images/vertical1.webp',
      'images/vertical2.webp',
      'images/vertical3.webp',
      'images/vertical4.webp'
    ],
    // Project 2 — 4 images
    [
      'images/vertical5.webp',
      'images/vertical6.webp',
      'images/vertical7.webp',
      'images/vertical8.webp'
    ],
    // Project 3 — 3 images
    [
      'images/vertical10.webp',
      'images/vertical12.webp',
      'images/vertical11.webp'
    ],
    // Project 4 — 3 images
    [
      'images/vertical9.webp',
      'images/vertical13.webp',
      'images/vertical14.webp' // Replace with your twelfth image.
    ]
  ],
  // Maximum feather width in pixels. The soft band grows as you scroll. 0 = sharp edge.
  filmRevealFeather: 340,
  film: 'images/books.mp4',
  portrait: 'images/portrait.webp',
  // Five projects, in page order. Each gallery uses the matching strips group above.
  // image = timeline hover preview; introImage = large project-opening image.
  // map.image = map image. All of these can be changed independently.
  // Optional gallery arrays override the rolling strip fallback.
  projects: [
    {
      title: 'The stage has collapsed into us!',
      indexTitle: 'the stage\nhas\ncollapsed\ninto us!',
      image: 'images/screen/cover1.webp',
      introImage: 'images/puppet.webp',
      titleStyle: 'collapse',
      // Rolling text between the opening image and title. Set enabled to false to hide.
      verticalText: { enabled: true, text: 'You are being watched.', duration: 56 },
      course: 'INT201',
      instructor: 'Ceren Çelik',
      description: 'My first project explores the concept of a theatre and redefines it by dissolving the boundary between performer and audience, turning everyone into performers for the space. Rather than designing a fixed stage, the project choreographs moments of exposure, retreat, and interaction through architecture itself.',
      // With text on the right, the sheet shows just the first collage.
      beforeMapImages: ['images/consumer.webp'],
      // When supplied, show the first collage beside these text blocks.
      beforeMapText: [
        "Today's society increasingly resembles a theatre where visibility, consumption, and surveillance shape everyday behavior. The boundary between spectator and performer gradually dissolves as everyday life becomes increasingly exposed. This project translates these conditions into architecture, revealing the theatre that already exists around us in everyday life.",
        "Control rarely announces itself. It emerges through repetition, expectation, and visibility, slowly becoming indistinguishable from everyday life. What begins as observation evolves into self-surveillance, where the performance of social roles no longer feels imposed, but willingly embraced as part of who we are and have become."
      ],
      // Small text below each image, left then right. Leave empty to keep the space blank.
      beforeMapCaptions: ['', ''],
      // Each mapping section is 3509 × 1865 pixels.
      // Three sections stay visible edge to edge; interval is milliseconds between instant cuts.
      mapping: {
        enabled: true,
        labelFontSize: 16, // Tracking-bar text, in pixels.
        interval: 1400,
        images: ['images/mapping1.webp', 'images/mapping2.webp', 'images/mapping3.webp', 'images/mapping4.webp'],
        // One tracking-bar caption per image, in the same order.
        labels: [
          'GRAFFITI - ACTION LOAN / TRAM - SPACE DIVIDE',
          'TRAM - SPACE DIVIDE / POLICE - MATERIAL/ IMMATERIAL LOAN',
          'CINEMA - CYCLE DIVIDE / HIGH SCHOOL - ACTION SWAP',
          'CATHOLIC CHURCH - IMMATERIAL SWAP'
        ]
      },
      // New sheet after the mapping. Empty image paths leave blank placeholders.
      renders: [
        { src: 'images/renderp1/2.png', alt: 'Sunlit studio and stairs' },
        { src: 'images/renderp1/3.png', alt: 'Observation tunnel entrance' },
        { src: 'images/renderp1/5.png', alt: 'Seating beside the translucent partition' },
        { src: 'images/renderp1/1.png', alt: 'Upper gallery overlooking the performance space' },
        { src: 'images/renderp1/4.png', alt: 'Street entrance at night' }
      ],
      sections: {
        perspective: 'images/sectionperspective.png',
        drawings: [
          { src: 'images/sectionaa.png', alt: 'Section A–A', width: 4489, height: 2617 },
          { src: 'images/sectionsbcd.png', alt: 'Sections B, C and D', width: 5142, height: 1509 }
        ],
        description: `The sections reveal a spatial apparatus that dismantles privacy through vertical and visual exposure.
By stacking transparent and semi-open zones, the architecture enforces participation; turning movement into performance, and the act of inhabiting into an act of being watched.
In this configuration, surveillance is not an external force but a spatial condition, where users involuntarily become both observers and performers within the same architectural frame.`
      },
      axonometric: {
        video: 'images/axonometric-video.mp4',
        videoSpeed: 0.75, // 1 = original speed, 0.5 = half speed.
        // Offsets in percent of the video frame, positive right and down.
        overlay: { src: 'images/axo-toplayer.png', x: 0, y: 0, scale: 1 },
        // Marker centers as percentages of the video frame.
        areas: [
          { x: 21, y: 78, title: 'Dance studio', text: 'A flexible studio for dance and focused study, allowing movement and concentration to coexist within the same space.' },
          { x: 51.5, y: 63.5, title: 'Observation tunnel', text: 'A passage that frames movement and directs attention, turning circulation into an experience of watching and being watched.' },
          { x: 81.8, y: 61.5, title: 'Presentation area', text: 'An adaptable setting for talks, screenings, and informal displays, where content and conversation can occupy the space.' },
          { x: 71.5, y: 41.5, title: 'Linguistic arts room', text: 'A quiet room for reading, writing, and spoken work, supported by a semi-transparent floor.' },
          { x: 62, y: 17.5, title: 'Visual experience', text: 'A space for projection, viewing, and visual experimentation, where light, image, and presence are continuously emitted.' },
          { x: 41.5, y: 30, title: 'Main stage', text: 'Two lowered platforms form an open framework for performance, shaped by the people who occupy them.' },
          { x: 23.5, y: 32.5, title: 'Backstage', text: 'A reconfigurable support space defined by moving walls, allowing privacy, preparation, and access to shift according to use.' }
        ]
      },
      spatialStudy: {
        enabled: true,
        planImage: 'images/diagram2.png',
        detailImage: 'images/d1-5_combined.png',
        description: 'The project questions how surveillance becomes internalized and how individuals are gradually pushed onto a stage without consent. Through overlapping sightlines, translucent surfaces, and exposed circulation, users remain constantly aware of one another. The boundary between observer and performer dissolves, turning everyday occupation into a shared act of visibility. The space becomes both a public stage and a critical device, revealing how privacy is quietly eroded through architecture.'
      },
      // Replace each window image with your own cutout. Transparent PNG/WebP works.
      diagram: {
        enabled: true,
        background: 'images/spatial-diagram.svg',
        windows: [
          { image: 'images/diag1.webp', label: 'Watching' },
          { image: 'images/diag2.webp', label: 'Enclosure' },
          { image: 'images/diag3.webp', label: 'Exposure' },
          { image: 'images/diag4.webp', label: 'Overhead' },
          { image: 'images/diag5.webp', label: 'Entry' },
          { image: 'images/diag6.webp', label: 'Performance' },
          { image: 'images/white.svg', label: 'Retreat' }
        ]
      },
      // Replace with your map, with the building centered. zoom: 1 = no zoom.
      map: {
        image: 'images/mapsalt.svg',
        zoom: 120,
        statement: 'How do we understand the existing stage?'
      }
    },
    {
      title: 'We were never invited.',
      indexTitle: 'we were\nnever\ninvited.',
      image: 'images/screen/cover2.webp',
      introImage: 'images/wwni-collage.png',
      explodedView: 'images/wwni/axonometric.png',
      renders: [
        { src: 'images/renderwwni/1.png', alt: 'Sunlit interior with timber partitions' },
        { src: 'images/renderwwni/2.webp', alt: 'Stepped seating beside the staircase' },
        { src: 'images/renderwwni/3.webp', alt: 'Reading area framed by timber screens' },
        { src: 'images/renderwwni/4.webp', alt: 'Taş Mektep entrance at night' }
      ],
      spatialProgram: {
        image: 'images/wwni/spatialprogram.png',
        paragraphs: [
          'The program is structured as a sequence of spatial tests rather than fixed functions. Each zone operates as a distinct condition, introducing different types of directional cues, pauses, or thresholds. These zones are distributed across the space, allowing multiple scenarios to be experienced simultaneously.',
          'Circulation is not linear but fragmented, encouraging users to navigate through choice, hesitation, and redirection.',
          'Programmatic elements are not defined by use alone, but by the type of interaction they produce. In this sense, the program acts as a framework for testing how space can influence movement, perception, and decision-making.'
        ]
      },
      manifesto: {
        map: 'images/wwni/mapping.png',
        drawings: [
          { src: 'images/wwni/axodiagram.png', alt: 'Axonometric diagram' },
          { src: 'images/wwni/sections.png', alt: 'Building sections' },
          { src: 'images/wwni/plans.png', alt: 'Floor plans' }
        ],
        paragraphs: [
          'This project emerges from the observation that exclusion rarely appears as an explicit act; it is embedded in everyday environments through subtle cues that shape who feels comfortable to enter, linger, or withdraw.',
          'What is often described as public or open space operates through unspoken hierarchies of familiarity, visibility, and perceived legitimacy.'
        ]
      },
      brochure: {
        front: 'images/wwni/opencall1.png',
        back: 'images/wwni/opencall2.png'
      },
      introAnimation: {
        video: 'images/animation2/wwni-web.mp4',
        finalImage: 'images/animation2/noworker1.png'
      },
      titleImage: 'images/wwni-title.png',
      course: 'INT202',
      instructor: 'Burçe Karadağ',
      description: 'This project begins with the invisible boundaries that shape who feels welcome, who hesitates, and who remains outside. Set within Taş Mektep, it proposes a research residence where these conditions are observed across the island, recorded, and reconstructed through small-scale spatial experiments. The building becomes a testing ground for access, belonging, and exclusion.'
    },
    {
      title: '2YAKA',
      titleStyle: 'yaka',
      image: 'images/screen/cover3.webp',
      introImage: 'images/2yaka/resim.png',
      renders: [
        { src: 'images/2yaka/resim3.png', alt: 'Team assembling the timber canopy above the bench' },
        { src: 'images/2yaka/resim1.png', alt: 'Completed seating structure beside the park path' },
        { src: 'images/2yaka/resim2.png', alt: 'People gathering around the new seating' },
        { src: 'images/2yaka/resim4.png', alt: 'Timber slats extending the original bench' },
        { src: 'images/2yaka/resim5.png', alt: 'Detail of the seat and upright timber frame' },
        { src: 'images/2yaka/resim6.png', alt: 'Panorama of the completed installations across the park' }
      ],
      park: {
        drawings: 'images/2yaka/drawings1.png',
        systemText: 'Following the model studies, the design was resolved as a lightweight timber system that extends the existing benches horizontally and introduces a canopy above. Repeated slats create shade without enclosing the park, while the open frames support different ways of sitting, leaning, and gathering. The system changes in length and orientation between locations, adapting to each bench and its view.',
        site: 'images/2yaka/site.png',
        siteCaption: 'The completed structure remains legible as an addition rather than a replacement. Its extended seat and overhead frame accommodate sitting, gathering, and informal play while keeping the original bench in use.',
        video: 'images/2yaka/acrossthepark.mp4',
        poster: 'images/2yaka/acrossthepark.png',
        title: 'across the park',
        description: 'Positioned along the park’s existing seating line, the modules respond to changes in circulation, orientation, and use. Their timber frames provide shade and orient the places to sit toward the surrounding view, accommodating both individual rest and collective use. Together, the interventions form a sequence of occupied edges while keeping the central activity areas open.',
        process: 'images/2yaka/designprocess2.png',
        models: 'images/2yaka/models.png',
        sketch: 'images/2yaka/sketch.png',
        processText: 'The process began with quick sketches exploring different ways of extending the existing benches. These ideas were then translated into physical models, allowing variations in posture, shade, structure, and gathering to be tested together. The strongest qualities of these studies were eventually combined and developed into the final family of modules.'
      },
      studio: 'DESIGN AND\nBUILD!\nSTUDIO',
      course: 'FADA 100',
      instructors: ['Derya Uzal', 'Hasan Murad Adalı'],
      assistants: ['Çiğdem Dağdelen', 'Şevval Naz Yılmazer'],
      collaboration: '*in collaboration with Üsküdar Municipality Parks and Gardens Directorate',
      contributions: 'concept development, design, fabrication and assembly',
      description: 'This project reactivates the underused seating elements of Şenol Güneş Park through a series of site-specific additions. Rather than replacing what already exists, it adapts these structures to the everyday needs of park users. Developed in collaboration with Üsküdar Municipality, the project creates new points of rest, use, and encounter.'
    },
    {
      title: 'Bajo la Fresca', indexTitle: 'Bajo\nla Fresca',
      entranceVideo: 'images/efimera/drone1.mp4', image: 'images/screen/cover4.webp',
      introImage: 'images/efimera/collage.png',
      renders: [
        { src: 'images/efimera/IMG_4381.png', alt: 'Looking up through the planting at the textile canopy' },
        { src: 'images/efimera/IMG_4392.png', alt: 'The textile installation stretching across the patio' },
        { src: 'images/efimera/IMG_4406.png', alt: 'Waves of fabric among the courtyard plants' }
      ],
      siteLabel: 'Patio San Basilio 44, Córdoba',
      team: 'Sara Serés Béjar, Özgün Ege Bilgiç, Elifsu Genç',
      description: 'In collaboration with AA Visiting School, we explored how a garden could grow in a courtyard with little room for planting. We tucked scented cotton petals into waves of fabric, carrying the colours and scents of the garden into the space where neighbours gather.'
    },
    {
      title: "there’s room for that, too...",
      indexTitle: "there’s room\nfor that,\ntoo...",
      titleStyle: 'room', category: 'studio', isNew: true,
      image: 'images/screen/cover5.webp',
      introImage: 'images/hostel diagrams/project brief image.png',
      course: 'INT301  /  Kadıköy, İstanbul',
      description: 'How long do you have to stay to belong somewhere? In this hostel, a neighbour on the way to the roof, a passer-by looking for a seat and a traveller spending the night all share the same address.',
      levels: [
        ['Basement','basement','−3.50 m'],
        ['Ground','ground','±0.00 m'],
        ['First','first','+5.00 m'],
        ['Second','second','+8.50 m'],
        ['Third','third','+12.00 m'],
        ['Roof','roof','+15.50 m']
      ],
      renders: [
        { src:'images/room/lobby.webp', alt:'Shared seating at the street entrance' },
        { src:'images/room/desk.webp', alt:'Reception desk and yellow wall' },
        { src:'images/room/stair.webp', alt:'Stair behind the translucent screen' },
        { src:'images/room/corner.webp', alt:'Curved timber shelving' },
        { src:'images/room/threshold.webp', alt:'Red screen beside the sleeping units' },
        { src:'images/room/beds.webp', alt:'Timber sleeping modules' }
      ]
    }
  ]
};

