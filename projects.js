// These notes also ground the server-side guide. Only the ID comes from the visitor.
const jobPhotos = Object.fromEntries([
  {
    id: 'deck', label: 'Backyard deck', trade: 'Decking & concrete',
    title: 'A deck with wraparound steps',
    alt: 'Wide brown deck with steps turning the corner onto a concrete patio beside a privacy fence',
    before: 'Smaller raised platform with a short central staircase and grass beside it',
    note: 'The old deck had one narrow set of steps. Alam built a wider deck with steps that wrap around the corner, poured the concrete patio below and added a fence for privacy.'
  },
  {
    id: 'porch', label: 'Front porch', trade: 'Exterior finishes',
    title: 'A wood-framed entry',
    alt: 'Covered front porch with wood cladding, railings and steps against grey siding',
    note: 'Look at how the wood around the front door picks up the colour of the steps and railings. The dark trim frames the entry and sets it apart from the grey siding along the house.'
  },
  {
    id: 'exterior', label: 'Exterior', trade: 'Exterior finishes',
    title: 'Wood and stone accents',
    alt: 'Two-storey home with a curved entry roof, timber posts, stone bases and wood accents above the garage',
    note: 'Alam worked on the exterior of this home. Notice how the warm wood above the garage repeats around the upstairs windows and at the entry, where the posts meet the grey stone bases.'
  },
  {
    id: 'kitchen', label: 'Kitchen', trade: 'Interior finishes',
    title: 'A bright kitchen remodel',
    alt: 'White kitchen island facing open shelving and a black sliding door with frosted glass panels',
    fixedCaption: true,
    note: 'Daylight from the skylights reflects off the white island and pale floors, making the whole kitchen feel fresh and new.'
  },
  {
    id: 'fence', label: 'Privacy fence', trade: 'Outdoor carpentry',
    title: 'Privacy around the deck',
    alt: 'Snow-dusted deck bordered by horizontal wood fencing with a lower section near the steps',
    note: 'The horizontal boards form a tall screen along the side of the deck. The fence steps down near the stairs, opening up the view into the yard.'
  },
  {
    id: 'feature-wall', label: 'Living room', trade: 'Interior finishes',
    title: 'A living room feature wall',
    alt: 'Vertical wood slats set into a pale veined wall with a floating white shelf and built-in shelves beside the window',
    note: 'The wood slats run all the way to the floor behind the floating shelf. Their warm colour picks up the floor tones and breaks up the wide stretch of pale wall.'
  },
  {
    id: 'mobile-home', label: 'Mobile home', trade: 'Exterior finishes',
    title: 'A mobile home with character',
    alt: 'Mobile home with grey siding, golden wood panels around two windows, black trim and a small wood porch',
    note: 'Shirzad brought warmth to the grey siding with golden wood panels around the windows. The black trim follows the roofline and frames each panel, giving this mobile home its own character.'
  },
  {
    id: 'island', label: 'Kitchen', trade: 'Interior finishes',
    title: 'A sunlit kitchen',
    alt: 'Sunlit kitchen with white cabinetry, black pulls, wood-toned flooring and a brass-toned tap on the island',
    note: 'Light from the wide window bounces off the white cabinets and counters, brightening the whole kitchen. The warm tones of the floor and brass-coloured tap soften the contrast between the black handles and white doors.'
  },
  {
    id: 'living', label: 'Lounge', trade: 'Interior carpentry',
    title: 'Looking out over the living room',
    alt: 'Open loft sitting area with a red sofa, timber brackets and wood railing overlooking a stone fireplace',
    note: 'From the sitting area you can see how the brackets line up on both walls. The open railing gives a clear view down to the stone fireplace and windows below.'
  },
  {
    id: 'sitting', label: 'Landing', trade: 'Interior finishes',
    title: 'Wood trim on the landing',
    alt: 'Green walls, wood-trimmed closet and a bench beside the stairs',
    note: 'The wood trim around the closet follows the same line as the baseboards. The green doors blend in with the wall so the trim stands out.'
  },
  {
    id: 'wood-kitchen', label: 'Kitchen', trade: 'Interior finishes',
    title: 'Warm wood in the kitchen',
    alt: 'Wood cabinets, island, tiled backsplash and wood floor in a kitchen with green walls',
    note: 'The cabinet doors and island share the same vertical wood detail. The light tile backsplash separates the two rows of cabinets.'
  },
  {
    id: 'bedroom', label: 'Bedroom', trade: 'Interior finishes',
    title: 'A window nook in the bedroom',
    alt: 'Light bedroom with wood baseboards, door trim and a recessed window nook',
    note: 'The wood baseboard runs around the corner and meets the window nook. The wood trim at the doorway and window picks up the same warm tone.'
  }
].map(photo => [photo.id, photo]));

const projects = [
  { label: 'Backyard deck', views: ['deck'] },
  {
    label: 'Home tour', views: ['exterior', 'living', 'sitting', 'wood-kitchen', 'bedroom'],
    scope: 'Alam worked on this home’s exterior. Inside, the focus is Alam’s woodwork. The exact scope of individual pieces is unconfirmed. Never attribute the whole build, specific furniture, cabinetry or other trades to Alam. These are different views, not a timeline.'
  },
  { label: 'Front porch', views: ['porch'] },
  { label: 'Kitchen', views: ['kitchen'] },
  { label: 'Privacy fence', views: ['fence'] },
  { label: 'Living room', views: ['feature-wall'] },
  { label: 'Mobile home', views: ['mobile-home'] },
  { label: 'Kitchen', views: ['island'] }
];

if (typeof module !== 'undefined') module.exports = { projects, jobPhotos };
