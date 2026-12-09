<?php
/**
 * MotifBridge AI - Curated Sample Demonstration Analyses
 *
 * Explicitly labelled demonstration content for bundled sample artworks so judges
 * and educators can explore the full 7-section AI Art Interpreter output reliably
 * even when GEMINI_API_KEY is not configured. Never disguised as live AI output.
 */

declare(strict_types=1);

function mb_get_sample_demo_analysis(string $demoKey): ?array
{
    $samples = [
        'adire_grid' => [
            'summary' => 'A disciplined 4x4 compartmentalized deep-indigo lattice displaying fine cream linear hatchings, dotted concentric spirals, and diamond cross-hatch motifs reminiscent of hand-painted starch-resist visual organization.',
            'visual_description' => [
                'overview' => 'Sixteen evenly proportioned deep-indigo square compartments separated by crisp warm-cream channels. Each square houses high-contrast fine-line geometric micro-patterns alternating across diagonals.',
                'dominant_shapes' => ['Compartmentalized squares', 'Concentric dotted rings', 'Parallel comb lines', 'Cross-hatched lozenges', 'Four-point star accents'],
                'colors' => [
                    ['name' => 'Deep Indigo', 'hex' => '#172554', 'role' => 'Primary ground field'],
                    ['name' => 'Warm Cream', 'hex' => '#FAF7F0', 'role' => 'Linear motif & grid channel contrast'],
                    ['name' => 'Midnight Slate', 'hex' => '#0F1A3D', 'role' => 'Subtle tonal depth shading'],
                    ['name' => 'Muted Gold', 'hex' => '#C9A45C', 'role' => 'Corner registration accents'],
                ],
                'composition' => 'Structured modular grid with uniform outer framing and rhythmic checkerboard alternation between radial and linear interior motifs.',
            ],
            'geometric_analysis' => [
                'symmetry' => 'Strong four-way reflectional symmetry across the overall composition, with local 4-fold rotational symmetry inside spiral and diamond compartments.',
                'repetition' => 'Periodic 4x4 planar tiling with alternating A/B motif placement along diagonals to prevent visual monotony.',
                'geometry' => 'Orthogonal Euclidean grid framing nested circles, 45-degree diagonal lattices, and equally spaced parallel chords.',
                'line_structures' => 'Fine uniform cream stroke weights contrasting sharply against solid dark negative fields; delicate dotted stippling punctuates intersections.',
                'pattern_density' => 'High interior micro-density balanced by clean medium-width border channels that give the eye structured breathing room.',
                'spatial_organization' => 'Compartmentalized cell hierarchy: outer border frame -> primary grid dividers -> individual motif cells -> micro-dot highlights.',
            ],
            'artistic_techniques' => [
                'observed_visual_structure' => 'Crisp digital vector rendering exhibiting clean geometric edges and deliberate contrast reminiscent of resist-dyed textiles.',
                'possible_craft_affinities' => [
                    'Visual affinity with starch-resist compartmental grids (such as Yoruba Adire Eleko)',
                    'Line-weight cadence echoes palm-rib stylus or metal-stencil paste drawing',
                    'Rhythmic stippling shares visual qualities with hand-dotted wax or paste resist',
                ],
                'repeated_motifs' => ['Comb-line parallel strokes', 'Concentric stippled spirals', 'Diamond cross-hatch tiles', 'Border dot cadence'],
                'layering_and_contrast' => 'High luminance contrast (deep indigo vs. warm cream) produces a vibrating figure-ground optical effect without requiring multiple bright hues.',
                'visual_rhythm' => 'Measured, percussive cadence: dense hatched cells alternate cleanly with open circular centers.',
                'evidence_disclaimer' => 'This image is a clean digital procedural study rather than a photograph of dyed fabric; physical fiber weave and dye bleed are not present.',
            ],
            'artistic_interpretation' => [
                'visual_mood' => 'Contemplative, architectural, and refined—combining serene nocturnal blue depth with intricate handmade-inspired warmth.',
                'composition_character' => 'Balances strict structural discipline with inviting micro-detail that rewards close inspection.',
                'design_characteristics' => ['High-contrast two-tone discipline', 'Modular scalability', 'Balanced visual weight', 'Strong border framing'],
                'possible_inspirations' => 'Draws structural inspiration from documented West African indigo resist-dyeing grids translated into contemporary algorithmic vector precision.',
            ],
            'cultural_context' => [
                'established_observations' => 'The visual layout directly reflects a documented compartmentalized grid architecture seen in Yoruba Adire Eleko starch-resist cloths from Southwestern Nigeria, though this specific file is a newly generated procedural study.',
                'possible_associations' => 'Grid-divided indigo compositions are historically prominent in Abeokuta and Ibadan textile workshops; however, individual geometric fillers (lines, dots, diamonds) are shared across many global and African traditions and do not carry a single universal symbolic meaning.',
                'uncertainty_notes' => 'Because this is an original procedural composition inspired by heritage layouts, no specific historical proverb, clan title, or ceremonial function should be assigned to it.',
                'confidence' => 'Moderate',
                'references' => [
                    'Jane Barbour & Doig Simmonds, Adire Cloth in Nigeria (Institute of African Studies, Univ. of Ibadan, 1971)',
                    'British Museum Collection Online — Yoruba Adire Eleko Archive',
                ],
            ],
            'creative_suggestions' => [
                'reinterpretation_ideas' => [
                    'Introduce subtle organic line jitter and linen canvas texture for a printmaking aesthetic.',
                    'Scale a single compartment to poster size as an architectural focal medallion.',
                    'Convert the high-contrast indigo/cream lattice into a raised tactile relief panel.',
                ],
                'complementary_palettes' => [
                    ['name' => 'Indigo & Terracotta Clay', 'colors' => ['#172554', '#FAF7F0', '#B65D3A', '#C9A45C']],
                    ['name' => 'Botanical Sage & Ink', 'colors' => ['#1E293B', '#FAF7F0', '#8A9A78', '#D6CFC0']],
                ],
                'modern_applications' => ['Contemporary scarf & resort-wear prints', 'Acoustic architectural wall panels', 'Bookbinding endpapers & editorial layouts', 'Accessible tactile relief tiles'],
                'suggested_variations' => [
                    'Increase grid density to 6x6 with four-way symmetry in Pattern Studio.',
                    'Blend with an earth-tone vertical stripe weave in Remix Studio.',
                ],
                'recommended_studio_preset' => [
                    'patternType' => 'grid_based',
                    'symmetry'    => 'four_way',
                    'complexity'  => 'complex',
                ],
            ],
            'ai_confidence' => [
                'overall_level'       => 'High',
                'visual_confidence'   => 'High',
                'cultural_confidence' => 'Moderate',
                'explanation'         => 'Visual geometry, color hierarchy, and grid repetition are observed directly with high certainty. Cultural association is kept at Moderate confidence and framed as structural inspiration rather than ethnographic provenance.',
            ],
            'accessibility_narration' => 'This square composition features a four-by-four grid of deep indigo tiles separated by warm cream lines. Inside each indigo square, crisp cream patterns alternate diagonally between concentric dotted spirals and tightly spaced cross-hatched diamonds bordered by parallel comb strokes. The overall impression is calm, structured, and richly textured through sharp light-on-dark contrast.',
        ],

        'strip_weave' => [
            'summary' => 'A vibrant narrow-strip geometric composition featuring alternating warp-striped channels and staggered stepped-diamond weft blocks in gold, terracotta, deep indigo, and cream.',
            'visual_description' => [
                'overview' => 'Multiple vertical strips arranged side by side, each subdivided into alternating bands of fine parallel stripes and bold stepped geometric blocks.',
                'dominant_shapes' => ['Narrow vertical bands', 'Stepped pyramids & diamonds', 'Notched horizontal bars', 'Checkerboard weave blocks'],
                'colors' => [
                    ['name' => 'Muted Gold', 'hex' => '#C9A45C', 'role' => 'Radiant focal block accent'],
                    ['name' => 'Terracotta', 'hex' => '#B65D3A', 'role' => 'Warm rhythmic contrast'],
                    ['name' => 'Deep Indigo', 'hex' => '#172554', 'role' => 'Structural anchor bands'],
                    ['name' => 'Soft Sage', 'hex' => '#8A9A78', 'role' => 'Secondary chromatic balance'],
                    ['name' => 'Warm Cream', 'hex' => '#FAF7F0', 'role' => 'High-contrast pinstripe breaks'],
                ],
                'composition' => 'Vertical strip modularity with intentional phase-shifted horizontal blocks creating syncopated diagonal movement.',
            ],
            'geometric_analysis' => [
                'symmetry' => 'Glide-reflection and translational offset across adjacent vertical strips, paired with local bilateral symmetry inside each stepped block.',
                'repetition' => 'Syncopated A-B-C horizontal register cycle shifted by half a block height between neighboring strips.',
                'geometry' => 'Strictly orthogonal warp-and-weft coordinate lattice producing quantized stepped diagonals.',
                'line_structures' => 'Tightly packed fine horizontal and vertical thread-like striations contrasting with crisp rectangular color fields.',
                'pattern_density' => 'High rhythmic density with zero empty void; visual pacing relies on shifts between fine stripes and large geometric blocks.',
                'spatial_organization' => 'Strip-assembled planar field: narrow vertical columns joined edge-to-edge generate macro-level diagonal stagger.',
            ],
            'artistic_techniques' => [
                'observed_visual_structure' => 'Digital geometric artwork modeling the rectilinear grid logic of handwoven narrow-strip textiles.',
                'possible_craft_affinities' => [
                    'Visual affinity with West African double-heddle narrow-strip weaving (such as Ghanaian Kente and Yoruba Aso-Oke)',
                    'Stepped diagonal quantization mirrors supplementary weft float weaving on an orthogonal loom',
                ],
                'repeated_motifs' => ['Stepped lozenge diamonds', 'Alternating pinstripe bridges', 'Notched comb bars'],
                'layering_and_contrast' => 'Warm golden ochre and terracotta vibrate energetically against deep indigo anchor bars.',
                'visual_rhythm' => 'Syncopated, musical polyrhythm caused by staggering block alignment from strip to strip.',
                'evidence_disclaimer' => 'Observed image is a digital procedural design study; no physical yarn twist, selvedge stitching, or loom tension irregularities are visible.',
            ],
            'artistic_interpretation' => [
                'visual_mood' => 'Celebratory, energetic, and regal while maintaining architectural precision.',
                'composition_character' => 'Demonstrates how simple orthogonal constraints yield rich musical syncopation.',
                'design_characteristics' => ['Staggered rhythm', 'Orthogonal precision', 'Warm-cool color tension', 'Modular strip alignment'],
                'possible_inspirations' => 'Inspired by the mathematical structure of West African strip-woven textiles studied in contemporary computational design.',
            ],
            'cultural_context' => [
                'established_observations' => 'Strip-assembled staggered block composition is a well-documented structural principle across West African narrow-strip weaving traditions, including Asante and Ewe Kente in Ghana and Yoruba Aso-Oke in Nigeria.',
                'possible_associations' => 'While authentic historical Kente weave patterns carry community-specific names and contexts, this original procedural composition is a contemporary study and does not replicate a named royal cloth.',
                'uncertainty_notes' => 'Color palettes alone cannot determine cultural origin or symbolic meaning without verified provenance from the weaver or community.',
                'confidence' => 'Moderate',
                'references' => [
                    'UNESCO Intangible Cultural Heritage — Craftsmanship of traditional woven textile Kente (2024)',
                    'Doran H. Ross, Wrapped in Pride (UCLA Fowler Museum, 1998)',
                ],
            ],
            'creative_suggestions' => [
                'reinterpretation_ideas' => [
                    'Explore a monochrome charcoal-and-cream edition to highlight pure stepped geometry.',
                    'Rotate 45 degrees in Remix Studio to transform strip stagger into dynamic herringbone.',
                    'Use sparse spacing between strips for minimalist editorial framing.',
                ],
                'complementary_palettes' => [
                    ['name' => 'Royal Indigo & Warm Brass', 'colors' => ['#172554', '#C9A45C', '#FAF7F0', '#242424']],
                    ['name' => 'Earth Ochre & Sage', 'colors' => ['#B65D3A', '#8A9A78', '#FAF7F0', '#3B2F2F']],
                ],
                'modern_applications' => ['Contemporary knitwear and jacquard weaving concepts', 'Exhibition wayfinding and stage backdrops', 'Educational mathematics & symmetry workshops'],
                'suggested_variations' => [
                    'Switch to Repeating pattern type with Terracotta & Gold palette in Pattern Studio.',
                    'Apply Woven Grid overlay and 2x2 brick repeat in Remix Studio.',
                ],
                'recommended_studio_preset' => [
                    'patternType' => 'repeating',
                    'symmetry'    => 'horizontal',
                    'complexity'  => 'complex',
                ],
            ],
            'ai_confidence' => [
                'overall_level'       => 'High',
                'visual_confidence'   => 'High',
                'cultural_confidence' => 'Moderate',
                'explanation'         => 'Rectilinear strip organization and stepped block rhythm are directly observable. Cultural framing stays appropriately broad across documented West African strip-weaving principles without falsely claiming historic authorship.',
            ],
            'accessibility_narration' => 'This vibrant composition is built from vertical narrow strips arranged side by side. Each strip alternates between finely striped bands and bold stepped diamond blocks in warm gold, terracotta, deep indigo, sage green, and cream. Adjacent strips are intentionally staggered so the bright geometric blocks form rhythmic diagonal steps across the canvas.',
        ],

        'earth_linear' => [
            'summary' => 'High-contrast charcoal-umber ground articulated with crisp cream chevrons, dotted channels, and mirrored triangular fields evocative of negative-space mud-dyed cloth geometry.',
            'visual_description' => [
                'overview' => 'Horizontal and vertical registers of deep charcoal-brown crossed by bold cream zigzag ladders, diamond centers, and rows of small hand-paced dots.',
                'dominant_shapes' => ['Chevron zigzags', 'Dotted parallel tracks', 'Hollow diamonds', 'Triangular wedge clusters'],
                'colors' => [
                    ['name' => 'Charcoal Umber', 'hex' => '#242424', 'role' => 'Dominant dark negative-space field'],
                    ['name' => 'Raw Cotton Cream', 'hex' => '#FAF7F0', 'role' => 'High-contrast graphic motifs'],
                    ['name' => 'Fired Clay', 'hex' => '#B65D3A', 'role' => 'Warm earth sub-bands'],
                    ['name' => 'Muted Ochre', 'hex' => '#C9A45C', 'role' => 'Subtle framing trim'],
                ],
                'composition' => 'Layered horizontal register bands separated by punctuated double-line dividers with central diamond focal anchors.',
            ],
            'geometric_analysis' => [
                'symmetry' => 'Strong bilateral reflection along horizontal band centerlines and vertical central axis.',
                'repetition' => 'Linear translational frieze repetition within each horizontal register.',
                'geometry' => 'Acute 45-to-60 degree triangular zigzags enclosed within strict horizontal parallel channels.',
                'line_structures' => 'Bold, crisp cream strokes paired with rhythmic punctate dots that soften angular corners.',
                'pattern_density' => 'Medium-to-high density with decisive dark breathing bands separating bright linear motifs.',
                'spatial_organization' => 'Stacked frieze architecture creating clear top-to-bottom narrative reading flow.',
            ],
            'artistic_techniques' => [
                'observed_visual_structure' => 'Graphic vector artwork modeling crisp negative-space contrast where light linear motifs emerge against deep earth-dark grounds.',
                'possible_craft_affinities' => [
                    'Visual affinity with Malian Bògòlanfini mud-dyed cloth negative-space painting',
                    'Punctuated chevron bands also echo incised ceramic collars and carved calabash surfaces',
                ],
                'repeated_motifs' => ['Zigzag chevron ladders', 'Double-dot tracks', 'Nested center lozenges'],
                'layering_and_contrast' => 'Dramatic tonal contrast ensures immediate readability even at small scale or in grayscale.',
                'visual_rhythm' => 'Steady marching cadence punctuated by sudden diagonal bursts across the central register.',
                'evidence_disclaimer' => 'Digital vector artwork; no physical tannin-dyed cotton weave or hand-brushed mud texture is present.',
            ],
            'artistic_interpretation' => [
                'visual_mood' => 'Grounded, poetic, and graphic—evoking warmth of fired earth and hand-spun raw cotton.',
                'composition_character' => 'Bold economy of means where minimal color achieves maximal structural richness.',
                'design_characteristics' => ['Graphic negative space', 'Frieze band hierarchy', 'Accessible high contrast', 'Tactile rhythm'],
                'possible_inspirations' => 'Draws visual inspiration from Bamana Bògòlanfini design principles reimagined for digital surface exploration.',
            ],
            'cultural_context' => [
                'established_observations' => 'High-contrast light-on-dark chevron and dotted bands share recognizable structural grammar with documented Malian Bògòlanfini textiles.',
                'possible_associations' => 'Traditional Bamana Bògòlanfini patterns belong to specialized women artists in Mali; however, this piece is a newly composed educational geometric study and carries no traditional ceremonial or encoded textual meaning.',
                'uncertainty_notes' => 'Visual resemblance to mud-cloth geometry must never be mistaken for authentic community-made Bògòlanfini or assigned invented proverbs.',
                'confidence' => 'Moderate',
                'references' => [
                    'Victoria L. Rovine, Bògòlanfini: The Art of Mud Cloth (2001)',
                    'Victoria and Albert Museum — Bogolanfini Technical Archive',
                ],
            ],
            'creative_suggestions' => [
                'reinterpretation_ideas' => [
                    'Translate directly into a tactile raised-relief SVG where cream lines form crisp elevated ridges.',
                    'Experiment with deep indigo replacing charcoal umber for a coastal-to-savannah palette fusion.',
                ],
                'complementary_palettes' => [
                    ['name' => 'Smoked Earth & Raw Linen', 'colors' => ['#242424', '#FAF7F0', '#B65D3A', '#8A9A78']],
                    ['name' => 'Midnight Indigo Negative', 'colors' => ['#172554', '#FAF7F0', '#C9A45C', '#334155']],
                ],
                'modern_applications' => ['Editorial book covers', 'Hand-woven rug concepts', 'Tactile museum educational boards'],
                'suggested_variations' => [
                    'Use Geometric pattern type with Earth Tones palette and Horizontal symmetry in Pattern Studio.',
                ],
                'recommended_studio_preset' => [
                    'patternType' => 'geometric',
                    'symmetry'    => 'horizontal',
                    'complexity'  => 'medium',
                ],
            ],
            'ai_confidence' => [
                'overall_level'       => 'High',
                'visual_confidence'   => 'High',
                'cultural_confidence' => 'Moderate',
                'explanation'         => 'Linear frieze geometry and luminance contrast are directly verified. Cultural context carefully separates inspiration from authentic Bamana craft provenance.',
            ],
            'accessibility_narration' => 'Against a deep charcoal-brown background, crisp warm-cream lines form stacked horizontal bands. Alternating registers feature sharp zigzag chevrons, rows of evenly spaced circular dots, and centered nested diamonds accented by subtle terracotta and ochre borders.',
        ],

        'mural_symmetry' => [
            'summary' => 'Bilateral stepped architectural composition pairing bold charcoal outlines with vibrant balanced planes of terracotta, muted gold, deep indigo, and sage over warm cream.',
            'visual_description' => [
                'overview' => 'A symmetrical stepped arch and nested geometric chevron facade outlined in confident dark lines against a sunlit cream ground.',
                'dominant_shapes' => ['Stepped silhouettes', 'Nested chevrons', 'Outlined triangles', 'Architectural rectangular portals'],
                'colors' => [
                    ['name' => 'Warm Cream', 'hex' => '#FAF7F0', 'role' => 'Sunlit architectural plaster field'],
                    ['name' => 'Charcoal', 'hex' => '#242424', 'role' => 'Bold structural outline keylines'],
                    ['name' => 'Terracotta', 'hex' => '#B65D3A', 'role' => 'Primary geometric plane fill'],
                    ['name' => 'Muted Gold', 'hex' => '#C9A45C', 'role' => 'Luminous stepped highlight'],
                    ['name' => 'Deep Indigo', 'hex' => '#172554', 'role' => 'Anchoring central portal contrast'],
                ],
                'composition' => 'Monumental bilateral architectural balance anchored by a strong horizontal base band and rising central stepped crest.',
            ],
            'geometric_analysis' => [
                'symmetry' => 'Exact vertical bilateral mirror symmetry across the central architectural axis.',
                'repetition' => 'Nested concentric stepping and mirrored flanking chevron wings.',
                'geometry' => 'Clean planar polygons—right-angled steps, 45-degree diagonal wings, and rectangular boundary pilasters.',
                'line_structures' => 'Consistent bold charcoal outlines enclose every color plane, enhancing crisp spatial separation.',
                'pattern_density' => 'Balanced medium density with generous warm-cream open space around upper stepped profiles.',
                'spatial_organization' => 'Facade-like elevation hierarchy: horizontal foundation plinth -> flanking geometric wings -> central stepped archway.',
            ],
            'artistic_techniques' => [
                'observed_visual_structure' => 'Graphic flat-plane composition utilizing consistent dark border keylines to separate chromatic zones.',
                'possible_craft_affinities' => [
                    'Visual affinity with Southern African architectural wall painting traditions (such as Ndebele courtyard murals)',
                    'Flat-plane outline discipline also relates to contemporary graphic printmaking and architectural ceramic tilework',
                ],
                'repeated_motifs' => ['Stepped terrace corners', 'Mirrored triangular wings', 'Double-framed archways'],
                'layering_and_contrast' => 'Thick dark outlines guarantee unmistakable edge separation between neighboring colors.',
                'visual_rhythm' => 'Monumental, symmetrical, and poised—leading the eye smoothly upward toward the stepped apex.',
                'evidence_disclaimer' => 'Digital vector artwork; no physical lime-plaster wall texture or brush marks are depicted.',
            ],
            'artistic_interpretation' => [
                'visual_mood' => 'Confident, welcoming, architectural, and luminous.',
                'composition_character' => 'Turns pure planar geometry into an inviting sense of threshold, shelter, and monumental harmony.',
                'design_characteristics' => ['Bilateral monumentality', 'Bold outline clarity', 'Generous negative space', 'Stepped silhouette'],
                'possible_inspirations' => 'Inspired by the geometric poise of Southern African mural traditions while remaining a contemporary original digital study.',
            ],
            'cultural_context' => [
                'established_observations' => 'Bold black-outlined geometric color fields arranged in bilateral stepped facades share strong visual affinity with twentieth- and twenty-first-century Ndebele architectural mural painting in South Africa.',
                'possible_associations' => 'Ndebele mural art—globally celebrated through artists such as Esther Mahlangu—is a living artistic tradition with specific community histories; this study explores general stepped symmetry rather than replicating a specific family homestead mural.',
                'uncertainty_notes' => 'Stepped bilateral geometry also appears in North African, Sahelian, and global architectural ornamentation; visual style alone does not establish cultural provenance.',
                'confidence' => 'Moderate',
                'references' => [
                    'Smithsonian National Museum of African Art — Contemporary Southern African Mural Studies',
                ],
            ],
            'creative_suggestions' => [
                'reinterpretation_ideas' => [
                    'Apply four-way mirror symmetry in Remix Studio to transform the facade into a bold ceramic floor medallion.',
                    'Export via Accessibility Tactile Studio—the thick charcoal outlines translate effortlessly into crisp raised ridges.',
                ],
                'complementary_palettes' => [
                    ['name' => 'Terracotta Courtyard', 'colors' => ['#FAF7F0', '#242424', '#B65D3A', '#C9A45C']],
                    ['name' => 'Indigo & Sage Facade', 'colors' => ['#FAF7F0', '#172554', '#8A9A78', '#C9A45C']],
                ],
                'modern_applications' => ['Architectural wayfinding murals', 'Exhibition poster identities', 'Laser-cut wooden relief panels'],
                'suggested_variations' => [
                    'Select Symmetrical pattern type with Terracotta & Gold palette in Pattern Studio.',
                ],
                'recommended_studio_preset' => [
                    'patternType' => 'symmetrical',
                    'symmetry'    => 'vertical',
                    'complexity'  => 'medium',
                ],
            ],
            'ai_confidence' => [
                'overall_level'       => 'High',
                'visual_confidence'   => 'High',
                'cultural_confidence' => 'Moderate',
                'explanation'         => 'Bilateral symmetry, stepped polygonal geometry, and outline contrast are directly observed. Cultural affinity is framed respectfully and transparently.',
            ],
            'accessibility_narration' => 'On a warm cream background, thick charcoal outlines form a symmetrical stepped architectural facade. Rising from a horizontal base band, mirrored terracotta and muted-gold chevrons flank a deep indigo central portal crowned by balanced stepped triangles.',
        ],

        'radial_beadwork' => [
            'summary' => 'Eight-fold rotational starburst composed of concentric rings of discrete circular bead-like units in deep indigo, muted gold, terracotta, sage, and cream.',
            'visual_description' => [
                'overview' => 'Concentric circular rings radiate outward from a luminous central eye, forming interlocking triangular petals built out of evenly spaced circular dot units.',
                'dominant_shapes' => ['Concentric circles', 'Eight-pointed starburst petals', 'Modular circular dot units', 'Serrated outer ring'],
                'colors' => [
                    ['name' => 'Deep Indigo', 'hex' => '#172554', 'role' => 'Outer framing & core contrast'],
                    ['name' => 'Muted Gold', 'hex' => '#C9A45C', 'role' => 'Radiant starburst rays'],
                    ['name' => 'Terracotta', 'hex' => '#B65D3A', 'role' => 'Warm inner petal accent'],
                    ['name' => 'Soft Sage', 'hex' => '#8A9A78', 'role' => 'Cooling orbital ring'],
                    ['name' => 'Warm Cream', 'hex' => '#FAF7F0', 'role' => 'Crisp optical bead separators'],
                ],
                'composition' => 'Centered polar composition with crisp radial balance and clear concentric orbital spacing.',
            ],
            'geometric_analysis' => [
                'symmetry' => '8-fold rotational symmetry (D8 dihedral group) with eight reflection axes intersecting at the center.',
                'repetition' => 'Polar angular repetition every 45 degrees combined with expanding radial rings.',
                'geometry' => 'Discrete polar point-lattice mapping modular circular nodes onto concentric circumferences.',
                'line_structures' => 'Implied curves and serrated triangles emerge entirely from discrete circular bead dots rather than continuous strokes.',
                'pattern_density' => 'High modular density in inner and outer collars balanced by clear negative-space channels between petals.',
                'spatial_organization' => 'Center-outward orbital hierarchy drawing immediate visual focus to the core.',
            ],
            'artistic_techniques' => [
                'observed_visual_structure' => 'Modular circular dot composition mathematically arranged on polar coordinates.',
                'possible_craft_affinities' => [
                    'Visual affinity with East African concentric beaded collars (such as Maasai and Samburu traditions)',
                    'Also echoes modular pixel-like geometric precision found in Southern and West African beadwork',
                ],
                'repeated_motifs' => ['Discrete bead circles', 'Radiating triangular rays', 'Alternating color rings'],
                'layering_and_contrast' => 'Cream separator rings prevent saturated indigo, terracotta, and sage bands from visually bleeding together.',
                'visual_rhythm' => 'Expanding harmonic pulse radiating evenly in all directions.',
                'evidence_disclaimer' => 'Digital vector study; no physical glass seed beads, hide backing, or sinew/nylon stitching is present.',
            ],
            'artistic_interpretation' => [
                'visual_mood' => 'Radiant, joyful, harmonious, and jewel-like.',
                'composition_character' => 'Illustrates how tiny modular units generate sweeping geometric radiance through mathematical counting.',
                'design_characteristics' => ['Polar precision', 'Modular pointillism', 'Color-ring separation', 'Strong central anchor'],
                'possible_inspirations' => 'Inspired by the geometric modularity of African radial beadwork traditions.',
            ],
            'cultural_context' => [
                'established_observations' => 'Concentric circular rings composed of modular colored dots reflect structural principles documented in East African radial beadwork collars as well as other circular ornament traditions.',
                'possible_associations' => 'Distinct African communities—including Maasai, Samburu, Zulu, Ndebele, and Yoruba beadworkers—maintain separate, specific conventions for color and form. No single meaning applies across regions.',
                'uncertainty_notes' => 'Because color conventions vary deeply by community, age-set, and period, this original procedural artwork is presented strictly as a geometric design study.',
                'confidence' => 'Moderate',
                'references' => [
                    'Smithsonian National Museum of African Art — Beadwork Regional Diversity Overview',
                ],
            ],
            'creative_suggestions' => [
                'reinterpretation_ideas' => [
                    'Tile in a 3x3 Kaleidoscope grid in Remix Studio for a contemporary textile print.',
                    'Convert dot rings into Braille-adjacent raised tactile bumps in Accessibility Studio.',
                ],
                'complementary_palettes' => [
                    ['name' => 'Indigo Starlight', 'colors' => ['#172554', '#FAF7F0', '#C9A45C', '#8A9A78']],
                    ['name' => 'Ochre & Coral Bead', 'colors' => ['#B65D3A', '#FAF7F0', '#C9A45C', '#242424']],
                ],
                'modern_applications' => ['Contemporary jewelry & enamel design', 'Circular woven coasters & home textiles', 'Interactive STEM geometry teaching'],
                'suggested_variations' => [
                    'Select Radial pattern type with Radial symmetry in Pattern Studio.',
                ],
                'recommended_studio_preset' => [
                    'patternType' => 'radial',
                    'symmetry'    => 'radial',
                    'complexity'  => 'complex',
                ],
            ],
            'ai_confidence' => [
                'overall_level'       => 'High',
                'visual_confidence'   => 'High',
                'cultural_confidence' => 'Moderate',
                'explanation'         => 'Eight-fold polar symmetry and discrete circular dot layout are verified directly. Cultural notes intentionally emphasize regional diversity rather than pan-African generalization.',
            ],
            'accessibility_narration' => 'A centered circular medallion radiates outward in concentric rings made of tiny distinct dots like glass beads. Starting from a bright gold and indigo core, eight triangular petals alternate in terracotta, cream, and sage green, framed by a crisp deep-indigo outer collar.',
        ],

        'ceramic_incised' => [
            'summary' => 'Warm terracotta surface study combining flowing curved vessel bands, incised herringbone hatching, and stippled punctate clay zones.',
            'visual_description' => [
                'overview' => 'Gently undulating bands across a warm fired-terracotta field decorated with fine diagonal herringbone strokes, dotted texture fields, and bold cream slip arcs.',
                'dominant_shapes' => ['Curved horizontal shoulder bands', 'Herringbone chevron hatches', 'Stippled dot pockets', 'Interlocking organic arcs'],
                'colors' => [
                    ['name' => 'Fired Terracotta', 'hex' => '#B65D3A', 'role' => 'Primary earthen clay surface'],
                    ['name' => 'Warm Slip Cream', 'hex' => '#FAF7F0', 'role' => 'Highlighted incised arc lines'],
                    ['name' => 'Smoked Charcoal', 'hex' => '#242424', 'role' => 'Carved groove shadow contrast'],
                    ['name' => 'Muted Ochre', 'hex' => '#C9A45C', 'role' => 'Burnished mineral warmth'],
                ],
                'composition' => 'Layered horizontal flow evoking the curved shoulder of a hand-coiled ceramic vessel.',
            ],
            'geometric_analysis' => [
                'symmetry' => 'Horizontal glide-reflection along herringbone ridges paired with gentle wave periodicity.',
                'repetition' => 'Continuous linear band repetition with alternating smooth and textured tactile zones.',
                'geometry' => 'Organic sine-like curves harmonized with crisp angular herringbone incisions.',
                'line_structures' => 'Contrasting thick flowing slip bands and fine closely spaced diagonal hatch strokes.',
                'pattern_density' => 'Alternating high-texture incised bands and calmer burnished clay breathing zones.',
                'spatial_organization' => 'Horizontal zonal stratification recalling functional vessel neck, shoulder, and belly transitions.',
            ],
            'artistic_techniques' => [
                'observed_visual_structure' => 'Digital surface illustration evoking incised and slip-decorated ceramic textures.',
                'possible_craft_affinities' => [
                    'Visual affinity with incised and roulette-textured hand-built African pottery traditions',
                    'Herringbone and punctate zoning echoes tactile grip bands on water-cooling and ceremonial vessels',
                ],
                'repeated_motifs' => ['Herringbone hatch bands', 'Punctate stipple troughs', 'Flowing slip crescents'],
                'layering_and_contrast' => 'Warm analogous terracotta-to-ochre base punctuated by crisp dark shadow grooves and pale clay slip lines.',
                'visual_rhythm' => 'Fluid, tactile, and organic—like hand-turned clay moving slowly beneath a carving stylus.',
                'evidence_disclaimer' => 'Digital vector artwork; no physical fired clay grain, kiln carbon clouding, or actual three-dimensional groove depth is present.',
            ],
            'artistic_interpretation' => [
                'visual_mood' => 'Warm, tactile, grounded, and intimately handcrafted in spirit.',
                'composition_character' => 'Demonstrates how alternating rough and smooth bands produce both visual beauty and ergonomic tactile interest.',
                'design_characteristics' => ['Organic-geometric harmony', 'Tactile band alternation', 'Warm mineral palette', 'Rhythmic incising'],
                'possible_inspirations' => 'Inspired by the rich variety of hand-built incised pottery traditions across West, Central, East, and Southern Africa.',
            ],
            'cultural_context' => [
                'established_observations' => 'Zonal incised herringbone bands and stippled textures are documented across numerous distinct African ceramic traditions—from Gbagyi pottery in Nigeria to Central and East African vessel styles.',
                'possible_associations' => 'Because hand-built ceramic decoration varies hugely by village, clay source, and functional use, a general geometric surface pattern should not be attributed to a single ethnic community without provenance.',
                'uncertainty_notes' => 'This piece is an original contemporary surface study celebrating ceramic incising geometry broadly.',
                'confidence' => 'Low',
                'references' => [
                    'Metropolitan Museum of Art — Heilbrunn Timeline of Art History: African Ceramics',
                    'British Museum — Ladi Kwali and Abuja Pottery Archive',
                ],
            ],
            'creative_suggestions' => [
                'reinterpretation_ideas' => [
                    'Generate a tactile relief SVG in Accessibility Studio to explore the carved groove geometry physically.',
                    'Pair terracotta surface grooves with deep indigo background transformation in Remix Studio.',
                ],
                'complementary_palettes' => [
                    ['name' => 'Kiln Clay & Ash', 'colors' => ['#B65D3A', '#FAF7F0', '#242424', '#C9A45C']],
                    ['name' => 'Clay & Indigo Slip', 'colors' => ['#B65D3A', '#172554', '#FAF7F0', '#8A9A78']],
                ],
                'modern_applications' => ['Architectural terracotta relief tiles', 'Tactile ceramic packaging embossing', 'Organic modern textile prints'],
                'suggested_variations' => [
                    'Explore Organic-Inspired pattern type with Terracotta & Gold palette in Pattern Studio.',
                ],
                'recommended_studio_preset' => [
                    'patternType' => 'organic_inspired',
                    'symmetry'    => 'horizontal',
                    'complexity'  => 'medium',
                ],
            ],
            'ai_confidence' => [
                'overall_level'       => 'Moderate',
                'visual_confidence'   => 'High',
                'cultural_confidence' => 'Low',
                'explanation'         => 'Visual surface rhythm and incised-style geometry are observed with high confidence. Cultural attribution is intentionally marked Low because incised herringbone ceramic zoning appears across many distinct regions and historical eras.',
            ],
            'accessibility_narration' => 'Across a warm terracotta clay background, flowing horizontal bands curve gently like the shoulder of a ceramic jar. Smooth bands alternate with tightly carved charcoal herringbone dashes, clustered pin-prick dots, and bright cream slip arcs.',
        ],
    ];

    return $samples[$demoKey] ?? null;
}
