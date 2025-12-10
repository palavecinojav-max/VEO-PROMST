import { PromptCategory, PromptTemplate, ImageStylePreset, ClothingItem } from "./types";

// Note: In a real production app, these would be actual Veo-generated video URLs.
// Using standard sample videos for demonstration purposes.
const SAMPLE_VIDEO_1 = "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4";
const SAMPLE_VIDEO_2 = "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";
const SAMPLE_VIDEO_3 = "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4";
const SAMPLE_VIDEO_4 = "https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4";

export const PROMPT_LIBRARY: PromptTemplate[] = [
  {
    id: '1',
    title: 'Cyberpunk City Drive',
    category: PromptCategory.FUTURISTIC,
    description: 'Recorrido nocturno por una ciudad futurista con luces de neón.',
    content: 'A low-angle tracking shot moving rapidly through a rain-slicked cyberpunk street at night. Neon signs in pink and cyan reflect off the wet pavement. Holographic advertisements flicker on skyscrapers. Steam rises from vents. The camera movement is smooth and cinematic, simulating a vehicle speed.',
    contentEs: 'Una toma de seguimiento de ángulo bajo que se mueve rápidamente a través de una calle cyberpunk mojada por la lluvia durante la noche. Letreros de neón en rosa y cian se reflejan en el pavimento húmedo. Anuncios holográficos parpadean en los rascacielos. Vapor sale de las rejillas de ventilación. El movimiento de la cámara es suave y cinematográfico, simulando la velocidad de un vehículo.',
    videoUrl: SAMPLE_VIDEO_1
  },
  {
    id: '2',
    title: 'Macro Nature Bloom',
    category: PromptCategory.NATURE,
    description: 'Timelapse detallado de una flor abriéndose.',
    content: 'Extreme macro close-up time-lapse of an exotic bioluminescent orchid blooming in a dark rainforest. The petals unfurl slowly, revealing glowing veins. Dewdrops glisten on the surface. Soft, ethereal lighting with a shallow depth of field focusing strictly on the flower center.',
    contentEs: 'Timelapse en primer plano macro extremo de una orquídea bioluminiscente exótica floreciendo en una selva oscura. Los pétalos se despliegan lentamente, revelando venas brillantes. Las gotas de rocío brillan en la superficie. Iluminación suave y etérea con una profundidad de campo reducida que se centra estrictamente en el centro de la flor.',
    videoUrl: SAMPLE_VIDEO_4
  },
  {
    id: '3',
    title: 'Abstract Fluid Ink',
    category: PromptCategory.ABSTRACT,
    description: 'Mezcla de tintas de colores en agua.',
    content: 'A mesmerizing abstract shot of gold and obsidian ink swirling together in clear water. Slow-motion capture. The fluids dance and combine, creating smoke-like tendrils. High contrast lighting, crystal clear 8k resolution, elegant and meditative atmosphere.',
    contentEs: 'Una fascinante toma abstracta de tinta dorada y obsidiana arremolinándose juntas en agua clara. Captura en cámara lenta. Los fluidos bailan y se combinan, creando zarcillos parecidos al humo. Iluminación de alto contraste, resolución 8k cristalina, atmósfera elegante y meditativa.',
    videoUrl: SAMPLE_VIDEO_2
  },
  {
    id: '4',
    title: 'Cute Pixar Style Robot',
    category: PromptCategory.ANIMATION,
    description: 'Un robot pequeño descubriendo una mariposa.',
    content: 'A 3D animated scene in the style of high-end feature films. A small, rusty but cute robot with large expressive lens eyes stands in a sunlit grassy meadow. It looks curiously at a blue butterfly landing on its finger. Warm golden hour lighting, vibrant colors, high fidelity textures.',
    contentEs: 'Una escena animada en 3D al estilo de películas de alta gama. Un robot pequeño, oxidado pero lindo, con grandes ojos de lente expresivos, está de pie en un prado cubierto de hierba iluminado por el sol. Mira con curiosidad a una mariposa azul que aterriza en su dedo. Iluminación cálida de la hora dorada, colores vibrantes, texturas de alta fidelidad.',
    videoUrl: SAMPLE_VIDEO_4
  },
  {
    id: '5',
    title: 'Drone Over Fjords',
    category: PromptCategory.CINEMATIC,
    description: 'Vuelo de dron sobre paisajes nórdicos.',
    content: 'Aerial drone shot soaring over majestic Norwegian fjords. Deep blue water cuts through steep, snow-capped mountains. The sun is breaking through the clouds, casting dramatic beams of light (god rays) onto the water surface. Photorealistic, 4k, epic scale.',
    contentEs: 'Toma aérea con dron volando sobre majestuosos fiordos noruegos. El agua azul profunda atraviesa montañas empinadas y cubiertas de nieve. El sol se abre paso entre las nubes, proyectando dramáticos rayos de luz (rayos divinos) sobre la superficie del agua. Fotorrealista, 4k, escala épica.',
    videoUrl: SAMPLE_VIDEO_3
  },
  {
    id: '6',
    title: 'Surreal Cloud Castle',
    category: PromptCategory.SURREAL,
    description: 'Un castillo flotando entre nubes de algodón de azúcar.',
    content: 'A dreamlike sequence showing a crystalline castle floating amongst pink and orange cotton-candy clouds. The architecture is impossible, with floating staircases. The sky is a gradient of twilight purple. Soft, fluffy textures, magical realism aesthetic.',
    contentEs: 'Una secuencia onírica que muestra un castillo cristalino flotando entre nubes de algodón de azúcar rosa y naranja. La arquitectura es imposible, con escaleras flotantes. El cielo es un degradado de púrpura crepuscular. Texturas suaves y esponjosas, estética de realismo mágico.',
    videoUrl: SAMPLE_VIDEO_1
  },
  {
    id: '7',
    title: '360° Bullet Time Orbit',
    category: PromptCategory.CAMERA,
    description: 'Cámara lenta 360 grados estilo Matrix alrededor de un sujeto.',
    content: 'A smooth 360-degree orbital camera shot moving around a samurai warrior frozen in mid-air jumping action. The background blurs slightly due to the camera motion, while the subject remains sharp. "Bullet time" effect, slow motion, dramatic rim lighting, particles suspended in the air. 4k cinematic resolution.',
    contentEs: 'Una toma de cámara orbital suave de 360 grados alrededor de un guerrero samurái congelado en medio de un salto. El fondo se desenfoca ligeramente debido al movimiento de la cámara, mientras que el sujeto permanece nítido. Efecto "Bullet time", cámara lenta, iluminación de borde dramática, partículas suspendidas en el aire. Resolución cinematográfica 4k.',
    videoUrl: SAMPLE_VIDEO_2
  },
  {
    id: '8',
    title: 'Hyperlapse 360° City',
    category: PromptCategory.CAMERA,
    description: 'Cámara rápida rotativa de 360 grados en una ciudad.',
    content: 'A high-speed 360-degree rotating hyperlapse in the center of Times Square. The camera spins rapidly while staying centered on a street performer. The city lights and crowds blur into streaks of light and motion around the center. Energetic, fast-paced, vibrant neon colors.',
    contentEs: 'Un hyperlapse giratorio de 360 grados de alta velocidad en el centro de Times Square. La cámara gira rápidamente mientras se mantiene centrada en un artista callejero. Las luces de la ciudad y las multitudes se desenfocan en rayas de luz y movimiento alrededor del centro. Enérgico, ritmo rápido, colores neón vibrantes.',
    videoUrl: SAMPLE_VIDEO_1
  },
  {
    id: '9',
    title: 'Isometric God View',
    category: PromptCategory.CAMERA,
    description: 'Perspectiva isométrica o vista de pájaro.',
    content: 'A high-angle isometric view (orthographic projection style) of a cozy miniature diorama study room. The camera is fixed but objects inside move gently: a cat sleeping, a clock ticking, pages turning. Warm lighting, detailed textures, tilt-shift effect making it look like a small toy set.',
    contentEs: 'Una vista isométrica de ángulo alto (estilo de proyección ortográfica) de una acogedora sala de estudio en miniatura tipo diorama. La cámara está fija pero los objetos dentro se mueven suavemente: un gato durmiendo, un reloj haciendo tictac, páginas pasando. Iluminación cálida, texturas detalladas, efecto tilt-shift que hace que parezca un pequeño set de juguetes.',
    videoUrl: SAMPLE_VIDEO_4
  },
  {
    id: '10',
    title: 'Worm\'s Eye Action',
    category: PromptCategory.CAMERA,
    description: 'Angulo extremadamente bajo (vista de gusano) siguiendo acción.',
    content: 'An extreme low-angle "worm\'s eye view" tracking shot following a skateboarder from ground level. The camera is inches from the concrete, capturing the texture of the ground rushing by. The skateboard wheels dominate the frame. Wide angle lens, dynamic motion blur on the edges.',
    contentEs: 'Una toma de seguimiento de ángulo extremadamente bajo "vista de gusano" siguiendo a un patinador desde el nivel del suelo. La cámara está a centímetros del concreto, capturando la textura del suelo pasando rápidamente. Las ruedas de la patineta dominan el encuadre. Lente gran angular, desenfoque de movimiento dinámico en los bordes.',
    videoUrl: SAMPLE_VIDEO_3
  }
];

export const IMAGE_STYLES: ImageStylePreset[] = [
  {
    id: 'dance',
    label: 'Baile de Cuarteto',
    emoji: '💃',
    prompt: 'The subject in the image starts dancing enthusiastically to a fast-paced tropical rhythm (Cuarteto style). Joyful hand movements, hips swaying, energetic footwork. A festive party atmosphere with colorful lights in the background. High energy, fun vibe.'
  },
  {
    id: 'christmas',
    label: 'Navidad Mágica',
    emoji: '🎄',
    prompt: 'Transform the scene into a magical Christmas winter wonderland. Soft snow falls gently around the subject. Twinkling fairy lights and holiday decorations appear in the background. The subject is illuminated by the warm glow of a fireplace or Christmas tree. Cozy, festive, and cinematic.'
  },
  {
    id: 'beach',
    label: 'En la Playa',
    emoji: '🏖️',
    prompt: 'Transport the subject to a sunny tropical beach paradise. Turquoise waves crash gently in the background. Palm trees sway in the warm breeze. Bright, high-contrast sunlight with lens flares. The atmosphere is relaxing and summery. 4k travel videography style.'
  },
  {
    id: 'horror',
    label: 'Película de Terror',
    emoji: '👻',
    prompt: 'The lighting dims and flickers ominously. Shadows lengthen and move unnaturally behind the subject. The atmosphere becomes gritty, desaturated, and terrifying, like a found-footage horror movie. A sense of dread and suspense. Film grain and distortion effects.'
  },
  {
    id: 'fight',
    label: 'Lucha Épica',
    emoji: '⚔️',
    prompt: 'The subject enters a dramatic combat stance, ready for an epic battle. Intense, high-contrast cinematic lighting with sparks flying in the air. The camera circles dynamically (orbit shot). Slow-motion action movie aesthetic. Powerful and heroic atmosphere.'
  },
  {
    id: 'zombie',
    label: 'Apocalipsis Zombie',
    emoji: '🧟',
    prompt: 'The environment transforms into a post-apocalyptic ruin. Smoke, ash, and debris float in the air. The lighting is cold and green-tinted. The subject looks around cautiously, tense and ready to run. In the blurred background, slow-moving silhouettes of zombies approach. Survival thriller style.'
  },
  {
    id: 'dino',
    label: 'Persecución de Dinosaurio',
    emoji: '🦖',
    prompt: 'A massive T-Rex stomps into the background of the scene, causing the camera to shake violently. The subject reacts with shock and urgency. Dust rises from the ground. Jurassic jungle environment with dramatic scale. Epic monster movie blockbuster feel.'
  }
];

export const CLOTHING_LIBRARY: ClothingItem[] = [
  // MALE
  { id: 'm1', gender: 'male', label: 'Traje Ejecutivo', emoji: '🕴️', prompt: 'wearing a sharp, tailored italian business suit, navy blue, with a white crisp shirt and a silk tie. Professional and elegant look.' },
  { id: 'm2', gender: 'male', label: 'Casual Urbano', emoji: '🧢', prompt: 'wearing streetwear fashion: a loose oversized hoodie, cargo pants, and high-top sneakers. Cool, modern urban aesthetic.' },
  { id: 'm3', gender: 'male', label: 'Armadura Sci-Fi', emoji: '🤖', prompt: 'wearing a futuristic high-tech exoskeleton armor with glowing neon blue accents. Metallic texture, cyberpunk soldier style.' },
  { id: 'm4', gender: 'male', label: 'Vikingo', emoji: '⚔️', prompt: 'wearing rugged leather and fur armor, with a heavy cloak. Nordic warrior style, weathered textures.' },
  { id: 'm5', gender: 'male', label: 'Deportivo', emoji: '🏃', prompt: 'wearing athletic sportswear, a running tank top and shorts. Ready for a marathon.' },

  // FEMALE
  { id: 'f1', gender: 'female', label: 'Vestido de Gala', emoji: '👗', prompt: 'wearing a stunning, floor-length red evening gown with sequins that sparkle. Elegant red carpet look, high fashion.' },
  { id: 'f2', gender: 'female', label: 'Cyberpunk', emoji: '🕶️', prompt: 'wearing a futuristic cyberpunk outfit: shiny latex jacket, neon accessories, and tactical boots. Edgy and rebellious style.' },
  { id: 'f3', gender: 'female', label: 'Casual Chic', emoji: '👚', prompt: 'wearing a comfortable oversized knit sweater and denim jeans. Cozy coffee shop aesthetic.' },
  { id: 'f4', gender: 'female', label: 'Fantasia Elfica', emoji: '🧝‍♀️', prompt: 'wearing an ethereal, flowing silk dress with intricate floral embroidery and silver jewelry. Fantasy princess style.' },
  { id: 'f5', gender: 'female', label: 'Uniforme Escolar', emoji: '🎒', prompt: 'wearing a classic school uniform with a plaid skirt, blazer, and tie. Anime academy style.' }
];