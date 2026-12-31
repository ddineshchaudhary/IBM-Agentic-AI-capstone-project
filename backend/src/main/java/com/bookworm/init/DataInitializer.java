package com.bookworm.init;

import com.bookworm.entity.Book;
import com.bookworm.entity.User;
import com.bookworm.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.bookworm.entity.Category;
import com.bookworm.repository.BookRepository;
import com.bookworm.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Value("${admin.email:admin@bookworm.com}")
    private String adminEmail;

    @Value("${admin.password:admin123}")
    private String adminPassword;

    @Override
    public void run(String... args) {
        createAdminIfMissing();
        if (categoryRepository.count() > 0) return;

        List<String> categoryNames = List.of(
                "Romance", "Mystery", "Science Fiction", "Fantasy", "Historical",
                "Biography", "Self Help", "Memoir", "Travel", "Cooking",
                "Children", "Young Adult", "Comics & Graphic Novels", "Poetry",
                "Drama", "Science", "Philosophy", "Religion", "Language Learning", "Non-Fiction"
        );

        categoryNames.forEach(name -> {
            if (!categoryRepository.existsByName(name)) {
                categoryRepository.save(new Category(name));
            }
        });

        Category selfHelp   = cat("Self Help");
        Category nonFiction = cat("Non-Fiction");
        Category mystery    = cat("Mystery");
        Category romance    = cat("Romance");
        Category fantasy    = cat("Fantasy");
        Category scifi      = cat("Science Fiction");
        Category children   = cat("Children");
        Category youngAdult = cat("Young Adult");
        Category travel     = cat("Travel");
        Category cooking    = cat("Cooking");
        Category science    = cat("Science");
        Category philosophy = cat("Philosophy");
        Category historical = cat("Historical");
        Category poetry     = cat("Poetry");
        Category biography  = cat("Biography");
        Category memoir     = cat("Memoir");
        Category drama      = cat("Drama");
        Category religion   = cat("Religion");
        Category language   = cat("Language Learning");
        Category comics     = cat("Comics & Graphic Novels");

        List<Book> books = List.of(

            // ── SELF HELP ──────────────────────────────────────────────
            b("The Art of Focus", "Arjun Patel",
                "A practical guide to mastering focus and boosting productivity every day.",
                "399", selfHelp, "Paperback", 4.5, 520, "ABC Publishers",
                "Arjun Patel is a productivity expert and bestselling author based in Mumbai, helping thousands achieve peak performance.",
                true, true, false),

            b("The Art of Learning", "Raj Patel",
                "Master the mindset and methods for effective lifelong learning.",
                "259", selfHelp, "Paperback", 4.3, 410, "Horizon Books",
                "Raj Patel is an educator and learning coach who has worked with top universities across Asia.",
                true, false, false),

            b("The Path to Success", "James Wright",
                "A practical guide to achieving goals with clarity and confidence.",
                "359", selfHelp, "Paperback", 4.4, 380, "Insight Press",
                "James Wright is a motivational speaker and entrepreneur who built three successful companies from scratch.",
                true, true, false),

            b("Mindful Living", "Priya Sharma",
                "A guide to finding peace and balance in our hectic modern world.",
                "279", selfHelp, "Paperback", 4.3, 460, "Inner Peace Press",
                "Priya Sharma is a mindfulness teacher and author based in Bangalore, with over 20 years of practice.",
                true, false, false),

            b("Atomic Habits for Beginners", "Neha Kapoor",
                "Small changes, remarkable results — build habits that actually stick.",
                "349", selfHelp, "Paperback", 4.6, 680, "Progress Books",
                "Neha Kapoor is a behavioural psychologist and corporate trainer based in Delhi.",
                false, true, false),

            b("The Power of No", "Vikram Nair",
                "Learn to say no without guilt and reclaim your time and energy.",
                "229", selfHelp, "eBook", 4.1, 290, "Clarity Press",
                "Vikram Nair coaches executives across Fortune 500 companies on boundaries and leadership.",
                false, false, true),

            b("Deep Work Mastery", "Rahul Sinha",
                "Conquer distractions and produce your best work in a distracted world.",
                "319", selfHelp, "Paperback", 4.4, 530, "Focus Publishing",
                "Rahul Sinha is a computer scientist and productivity author who runs a popular YouTube channel.",
                false, true, false),

            // ── NON-FICTION ────────────────────────────────────────────
            b("Joy of Minimalism", "Daniel Reed",
                "Declutter your life to uncover peace, clarity, and joy.",
                "149", nonFiction, "Paperback", 4.0, 345, "ABC Publishers",
                "Daniel Reed is a writer, minimalist, and productivity coach based in San Francisco.",
                true, false, true),

            b("Thinking, Fast and Slow Simplified", "Ananya Roy",
                "The psychology of decision-making explained in plain language.",
                "299", nonFiction, "Paperback", 4.5, 480, "Mind Works Press",
                "Ananya Roy holds a PhD in cognitive psychology from IIT Bombay.",
                false, true, false),

            b("The Infinite Game of Business", "Siddharth Rao",
                "Why companies that play the long game win in the end.",
                "399", nonFiction, "Hardcover", 4.3, 310, "Strategy Press",
                "Siddharth Rao is a business strategist who has advised startups and multinationals alike.",
                false, false, true),

            b("Factfulness", "Meera Iyer",
                "Ten reasons we are wrong about the world and why things are better than we think.",
                "349", nonFiction, "Paperback", 4.7, 540, "Global Lens Books",
                "Meera Iyer is a public health researcher and TED speaker with two decades of field experience.",
                true, true, false),

            // ── MYSTERY ───────────────────────────────────────────────
            b("The Midnight Hour", "James Adams",
                "Haunting tale of a man's journey through the shadows of a forgotten past.",
                "299", mystery, "Paperback", 4.2, 650, "Dark Tales Publishing",
                "James Adams is a thriller writer known for atmospheric storytelling and deeply complex characters.",
                false, true, false),

            b("The Vanishing House", "Clara Nelson",
                "A chilling mystery unfolds within a house that disappears at dawn.",
                "99", mystery, "eBook", 3.9, 220, "Midnight Press",
                "Clara Nelson blends supernatural elements with psychological thrills in every novel.",
                false, false, true),

            b("The Code Breaker", "Mike Chen",
                "A gripping thriller about a hacker who uncovers a global conspiracy.",
                "399", mystery, "eBook", 4.2, 290, "Tech Noir Publishing",
                "Mike Chen is a former software engineer turned thriller author.",
                false, true, false),

            b("The Detective's Notebook", "Jack Morrison",
                "Follow Detective Holt as he unravels a series of impossible crimes.",
                "319", mystery, "Paperback", 4.4, 510, "Clue & Dagger Press",
                "Jack Morrison spent 10 years as a police consultant before turning to writing.",
                false, true, false),

            b("Shadows on the Wall", "Rekha Menon",
                "A retired inspector is drawn back in when old crimes resurface in her hometown.",
                "279", mystery, "Paperback", 4.3, 370, "Crimson Ink",
                "Rekha Menon is a former journalist whose debut mystery became a national bestseller.",
                false, false, true),

            b("The Last Witness", "Paul Knight",
                "One woman holds the key to a twenty-year-old murder — but someone wants her silenced.",
                "349", mystery, "Hardcover", 4.5, 420, "Suspense House",
                "Paul Knight writes edge-of-your-seat legal thrillers set across courtrooms in London and Mumbai.",
                false, true, false),

            b("The Quiet Killer", "Aisha Bose",
                "A forensic accountant stumbles onto a billion-dollar fraud — and a body count.",
                "299", mystery, "eBook", 4.1, 260, "Dark Ledger Press",
                "Aisha Bose is a chartered accountant who turned her industry knowledge into fiction gold.",
                false, false, true),

            // ── ROMANCE ───────────────────────────────────────────────
            b("Beneath the Stars", "Jessica Martin",
                "A heartwarming tale where two souls find each other across continents.",
                "499", romance, "Hardcover", 4.6, 890, "Love & Letters Press",
                "Jessica Martin writes romance and drama novels that have captivated millions of readers worldwide.",
                false, true, false),

            b("Love in Paris", "Sarah Johnson",
                "A passionate love story set against the beautiful backdrop of Paris.",
                "299", romance, "Paperback", 4.5, 580, "Heart & Soul Press",
                "Sarah Johnson writes romance novels set in iconic cities, transporting readers to magical places.",
                false, false, true),

            b("Second Chances in Goa", "Divya Mehta",
                "Two ex-lovers meet at a beach resort and question every choice they made.",
                "249", romance, "Paperback", 4.4, 460, "Sunset Books",
                "Divya Mehta is a Mumbai-based author whose stories capture the heat and colour of coastal India.",
                false, true, false),

            b("A Winter in London", "Sophie Clarke",
                "A British diplomat and an Indian chef fall in love over a snowy season.",
                "329", romance, "Hardcover", 4.6, 610, "Seasons Press",
                "Sophie Clarke is a dual-nationality author whose cross-cultural romances resonate globally.",
                true, false, true),

            b("Letters Never Sent", "Priya Nambiar",
                "Decades of unsent letters reveal a love story that defied time and distance.",
                "199", romance, "eBook", 4.2, 310, "Ink & Heart",
                "Priya Nambiar's epistolary romances are known for their lyrical prose and emotional depth.",
                false, false, true),

            // ── SCIENCE FICTION ───────────────────────────────────────
            b("The Final Frontier", "Laura Mitchell",
                "A mission to deep space uncovers secrets that could change humanity forever.",
                "359", scifi, "Paperback", 4.1, 310, "Galaxy Press",
                "Laura Mitchell has a background in aerospace engineering, lending technical authenticity to her stories.",
                false, true, false),

            b("Stars and Dreams", "Luna Ray",
                "A visionary tale about humanity's quest to colonise the stars.",
                "289", scifi, "eBook", 4.0, 270, "Cosmos Books",
                "Luna Ray is a science fiction writer and astronomer who combines scientific accuracy with imagination.",
                false, false, true),

            b("Neon City 2077", "Aryan Dev",
                "In a cyberpunk megacity, one rebel coder fights to expose the AI overlords.",
                "379", scifi, "Paperback", 4.4, 490, "Circuit Fiction",
                "Aryan Dev is a software architect by day and speculative fiction writer by night.",
                false, true, false),

            b("The Mars Protocol", "Dr. Kavitha Reddy",
                "Earth's last colony on Mars discovers it was never alone.",
                "419", scifi, "Hardcover", 4.5, 380, "Red Planet Books",
                "Dr. Kavitha Reddy is an astrophysicist whose hard sci-fi novels are acclaimed for their accuracy.",
                true, false, false),

            b("Echo of the Machine", "Rohan Das",
                "An android gains consciousness and must choose between loyalty and freedom.",
                "299", scifi, "eBook", 4.2, 330, "Silicon Dreams",
                "Rohan Das explores ethics, identity, and technology in his award-winning science fiction.",
                false, false, true),

            // ── FANTASY ───────────────────────────────────────────────
            b("The Great Adventure", "Tom Hardy",
                "An epic journey through magical lands filled with wonder and danger.",
                "450", fantasy, "Paperback", 4.3, 430, "Epic Tales Publishing",
                "Tom Hardy's world-building has earned him a dedicated following among genre readers.",
                false, true, false),

            b("Throne of Ashes", "Nisha Pillai",
                "A displaced princess must reclaim her kingdom using ancient forgotten magic.",
                "499", fantasy, "Hardcover", 4.7, 720, "Crown & Quill",
                "Nisha Pillai draws on South Asian mythology to craft her richly imagined fantasy worlds.",
                true, true, false),

            b("The Forgotten Realm", "Chris Ward",
                "Beyond the edge of every map lies a kingdom only the lost can find.",
                "349", fantasy, "Paperback", 4.3, 360, "Mystic Gate Press",
                "Chris Ward has written over a dozen fantasy novels and hosts a fantasy fiction podcast.",
                false, false, true),

            b("The Dragon Keeper's Daughter", "Meena Krishnan",
                "A young girl raised among dragons discovers her human heritage — and a war.",
                "299", fantasy, "Paperback", 4.4, 410, "Dragon Fire Books",
                "Meena Krishnan writes fantasy for all ages, weaving folklore into high-stakes adventure.",
                false, true, false),

            // ── HISTORICAL ────────────────────────────────────────────
            b("Ancient Empires", "Robert Brown",
                "A sweeping historical epic of civilizations that shaped our world.",
                "449", historical, "Hardcover", 4.5, 390, "Heritage Press",
                "Robert Brown is a historian who brings the ancient world to life with vivid storytelling.",
                false, true, false),

            b("The Spice Traders", "Aarti Bhat",
                "Follow a merchant family across the Indian Ocean spice routes in the 1600s.",
                "379", historical, "Paperback", 4.4, 320, "Maritime Press",
                "Aarti Bhat is a historian of the early modern period specialising in South Asian trade.",
                false, false, true),

            b("Crown of Thorns", "William Frost",
                "A spy in the court of Queen Elizabeth navigates treachery and betrayal.",
                "429", historical, "Hardcover", 4.6, 450, "Tudor Tales",
                "William Frost spent years at the British National Archives researching Elizabethan espionage.",
                true, true, false),

            b("The Partition Letters", "Simran Kaur",
                "Two families torn apart by the 1947 Partition find one another through letters.",
                "299", historical, "Paperback", 4.8, 680, "Roots & Wings Press",
                "Simran Kaur writes emotionally resonant historical fiction rooted in real events.",
                true, false, false),

            // ── BIOGRAPHY ─────────────────────────────────────────────
            b("Einstein: A Life", "Thomas Clarke",
                "The definitive biography of the greatest scientific mind of the 20th century.",
                "499", biography, "Hardcover", 4.7, 620, "Legacy Books",
                "Thomas Clarke is a science journalist and biographer who spent a decade researching Einstein.",
                true, true, false),

            b("Gandhi: The Quiet Revolutionary", "Anjali Desai",
                "A fresh perspective on Gandhi's life beyond the textbook myths.",
                "399", biography, "Hardcover", 4.6, 540, "Truth & Light Press",
                "Anjali Desai is a political historian and professor at Jawaharlal Nehru University.",
                true, false, false),

            b("Elon: The Relentless Dreamer", "Suresh Pillai",
                "An unauthorised but thoroughly researched look at Elon Musk's journey.",
                "349", biography, "Paperback", 4.2, 480, "Silicon Pages",
                "Suresh Pillai is a technology journalist who has covered Silicon Valley for 15 years.",
                false, true, false),

            // ── MEMOIR ────────────────────────────────────────────────
            b("Mountains of the Mind", "David Lewis",
                "An inspiring memoir of climbing the world's highest peaks.",
                "229", travel, "Paperback", 4.4, 340, "Summit Books",
                "David Lewis is an adventurer and travel writer who has scaled mountains on every continent.",
                false, false, false),

            b("Born to Run Again", "Shalini Verma",
                "How a road accident led me to run six ultramarathons in six months.",
                "249", memoir, "Paperback", 4.5, 360, "Finish Line Press",
                "Shalini Verma is a long-distance runner, physiotherapist, and motivational speaker.",
                false, false, true),

            b("From Slum to Startup", "Arjun Khanna",
                "Growing up in Dharavi and building a tech unicorn — in my own words.",
                "299", memoir, "Paperback", 4.8, 590, "Grit & Glory Books",
                "Arjun Khanna is the co-founder of three companies and a TEDx speaker.",
                true, true, false),

            // ── TRAVEL ────────────────────────────────────────────────
            b("Chai & Cobblestones", "Leela Nair",
                "Solo backpacking through Europe on ₹3,000 a day — a real travel diary.",
                "199", travel, "Paperback", 4.3, 410, "Wanderlust Books",
                "Leela Nair is a travel blogger and photographer who has visited 55 countries.",
                false, false, true),

            b("The Road to Spiti", "Karan Mehta",
                "A motorcycle journey through the high-altitude Spiti Valley.",
                "249", travel, "Paperback", 4.6, 520, "Horizon Riders",
                "Karan Mehta is an adventure travel writer and motorcycle journalist.",
                false, true, false),

            b("Postcards from Japan", "Yui Tanaka",
                "365 days in Japan — culture, food, friendship, and a little heartbreak.",
                "299", travel, "Hardcover", 4.5, 380, "East Wind Press",
                "Yui Tanaka divides her time between Tokyo and Chennai and writes about cross-cultural living.",
                false, false, false),

            // ── COOKING ───────────────────────────────────────────────
            b("Italian Kitchen Secrets", "Maria Rossi",
                "Authentic Italian recipes passed down through generations in Tuscany.",
                "549", cooking, "Hardcover", 4.8, 720, "Gourmet Press",
                "Maria Rossi grew up in Tuscany and has spent her life preserving Italian culinary traditions.",
                true, false, false),

            b("The Spice Route Kitchen", "Anamika Shetty",
                "80 recipes that trace the journey of spice from field to feast.",
                "449", cooking, "Hardcover", 4.7, 580, "Saffron Books",
                "Anamika Shetty is a Michelin-trained chef who runs her own restaurant in Bangalore.",
                true, true, false),

            b("Bake Like a Pro", "Chloe Baker",
                "From sourdough to croissants — master artisan baking at home.",
                "399", cooking, "Hardcover", 4.6, 430, "Oven & Flour",
                "Chloe Baker is a pastry chef and cookbook author with 12 years in professional kitchens.",
                false, true, false),

            b("Zero-Waste Kitchen", "Nina Mehta",
                "Delicious, sustainable cooking with zero food waste.",
                "299", cooking, "Paperback", 4.4, 290, "Green Plate Press",
                "Nina Mehta is an environmental nutritionist and sustainable food advocate.",
                false, false, true),

            // ── CHILDREN ──────────────────────────────────────────────
            b("The Lost Kitten", "Emily Parker",
                "A heartwarming tale of courage, friendship, and feline adventure.",
                "339", children, "Hardcover", 4.7, 760, "Sunshine Books",
                "Emily Parker has been writing children's books for 15 years, bringing joy to young readers.",
                false, false, true),

            b("Mia and the Magic Garden", "Ananya Krishnan",
                "When Mia plants a seed, she has no idea it will grow into a whole new world.",
                "249", children, "Hardcover", 4.8, 820, "Rainbow Books",
                "Ananya Krishnan is a former primary school teacher who writes for the 5-8 age group.",
                true, true, false),

            b("Captain Zara's Space Pod", "Ravi Sharma",
                "Eight-year-old Zara fixes her broken space pod and flies home alone.",
                "199", children, "Paperback", 4.6, 640, "Star Kids Press",
                "Ravi Sharma writes STEM-inspired adventure stories for early readers.",
                false, true, false),

            b("The Brave Little Firefly", "Preethi Das",
                "A tiny firefly learns that courage isn't the absence of fear.",
                "179", children, "Hardcover", 4.7, 710, "Glow Books",
                "Preethi Das is an illustrator and author whose picture books have won multiple awards.",
                false, false, true),

            // ── YOUNG ADULT ───────────────────────────────────────────
            b("The Young Warriors", "Alex Turner",
                "A gripping young adult adventure about courage and unlikely friendship.",
                "199", youngAdult, "Paperback", 4.1, 380, "Future Reads",
                "Alex Turner writes action-packed YA novels that inspire young readers to be brave.",
                false, false, true),

            b("The Invisible Girl", "Pooja Rao",
                "Fifteen-year-old Diya discovers she can turn invisible — and that it comes with a price.",
                "249", youngAdult, "Paperback", 4.5, 520, "Teen Spark",
                "Pooja Rao is a YA author and school counsellor who writes about identity and belonging.",
                true, true, false),

            b("Next Step", "Ankit Joshi",
                "Four friends navigate board exams, first love, and the pressure to be perfect.",
                "219", youngAdult, "Paperback", 4.4, 470, "Campus Books",
                "Ankit Joshi writes relatable YA fiction set in the competitive world of Indian schools.",
                false, true, false),

            b("Storm Chaser Academy", "Dana Rivers",
                "A teen meteorologist tracks a record-breaking tornado while chasing the truth about her father.",
                "279", youngAdult, "Paperback", 4.3, 340, "Vortex Publishing",
                "Dana Rivers writes science-forward YA thrillers that make STEM exciting for teenagers.",
                false, false, true),

            // ── SCIENCE ───────────────────────────────────────────────
            b("Deep Ocean Mysteries", "Dr. Sarah Wells",
                "Exploring the unexplored depths of the world's oceans.",
                "389", science, "Hardcover", 4.4, 310, "Scientific Mind Press",
                "Dr. Sarah Wells is a marine biologist and oceanographer at the Scripps Institution.",
                false, false, false),

            b("The Quantum World", "Prof. Anil Kumar",
                "Quantum physics explained without the maths — for the curious reader.",
                "329", science, "Paperback", 4.5, 420, "Particle Press",
                "Prof. Anil Kumar is a physicist at TIFR who writes popular science books.",
                false, true, false),

            b("Climate Code Red", "Tara Singh",
                "The science behind climate change and what we can still do about it.",
                "299", science, "Paperback", 4.6, 510, "Green Earth Books",
                "Tara Singh is an environmental scientist and climate policy consultant.",
                true, true, false),

            b("The Brain Atlas", "Dr. Nandini Rao",
                "A visual journey through the human brain — what we know, and what still baffles us.",
                "449", science, "Hardcover", 4.7, 350, "Neural Press",
                "Dr. Nandini Rao is a neuroscientist whose popular lectures on YouTube have millions of views.",
                true, false, false),

            // ── PHILOSOPHY ────────────────────────────────────────────
            b("The Philosophy of Now", "Zara Ahmed",
                "Exploring present-moment thinking and its transformative power.",
                "359", philosophy, "Paperback", 4.2, 280, "Wisdom Press",
                "Zara Ahmed holds a doctorate in Philosophy from Oxford and lectures worldwide.",
                false, false, false),

            b("Stoic in the City", "Harsh Vardhan",
                "Applying the wisdom of the Stoics to modern urban life.",
                "249", philosophy, "Paperback", 4.4, 360, "Agora Books",
                "Harsh Vardhan is a philosophy professor who writes accessibly about ancient wisdom.",
                false, true, false),

            b("The Ethics of AI", "Dr. Meghna Tiwari",
                "Can machines be moral? A philosopher and AI researcher debates herself.",
                "399", philosophy, "Hardcover", 4.6, 290, "Logic Tree Press",
                "Dr. Meghna Tiwari is a professor of philosophy and computer science at IIT Delhi.",
                true, false, true),

            // ── POETRY ───────────────────────────────────────────────
            b("Poetry of Life", "Emma Davis",
                "A beautiful collection of poems about love, loss, and the human experience.",
                "149", poetry, "Paperback", 4.3, 190, "Verse & Prose",
                "Emma Davis is a celebrated poet whose work has been featured in literary journals worldwide.",
                false, false, false),

            b("Monsoon Verses", "Kavya Nair",
                "Forty poems written during forty rainy days in Kerala.",
                "129", poetry, "Paperback", 4.5, 260, "Rain & Ink",
                "Kavya Nair is a Malayalam-English bilingual poet and Sahitya Akademi award winner.",
                false, false, true),

            // ── DRAMA ────────────────────────────────────────────────
            b("The Stage is Set", "Ritu Sharma",
                "A drama teacher's journey to stage the most ambitious school play of all time.",
                "229", drama, "Paperback", 4.3, 210, "Curtain Call Press",
                "Ritu Sharma is a theatre director and playwright with 25 years on stage.",
                false, false, true),

            // ── RELIGION ─────────────────────────────────────────────
            b("The Gita for Everyone", "Swami Prakash",
                "A plain-language retelling of the Bhagavad Gita for the modern reader.",
                "199", religion, "Paperback", 4.7, 640, "Dharma Books",
                "Swami Prakash is a spiritual teacher who has spent 30 years making ancient texts accessible.",
                true, false, false),

            b("Sufi Stories", "Amir Jalal",
                "Timeless parables from the Sufi tradition, retold for today.",
                "179", religion, "Paperback", 4.6, 410, "Mystic River Press",
                "Amir Jalal is a scholar of Islamic philosophy and comparative religion.",
                false, false, true),

            // ── LANGUAGE LEARNING ─────────────────────────────────────
            b("The Language of Stars", "Carlos Rivera",
                "Learn Spanish through stories set under the night sky.",
                "249", language, "eBook", 4.2, 350, "Lingue Press",
                "Carlos Rivera develops unique story-based language learning methods.",
                false, false, true),

            b("Japanese in 30 Days", "Yuki Handa",
                "A structured, story-driven approach to mastering Japanese basics.",
                "299", language, "Paperback", 4.4, 420, "Kanji & More",
                "Yuki Handa is a language teacher and app developer based in Pune.",
                false, true, false),

            // ── COMICS ───────────────────────────────────────────────
            b("Comic Legends Vol. 1", "Andy Summers",
                "The origin stories of the greatest comic book heroes ever created.",
                "199", comics, "Paperback", 4.6, 840, "Panel Arts",
                "Andy Summers is a veteran comic book writer with over 200 published titles.",
                false, false, true),

            b("The Mumbai Avenger", "Sagar Tiwari",
                "A street-level superhero protects Mumbai's streets from corporate criminals.",
                "249", comics, "Paperback", 4.5, 560, "Desi Comics",
                "Sagar Tiwari is the creator of India's best-selling original superhero comic series.",
                true, true, false)
        );

        bookRepository.saveAll(books);
        System.out.println("Data initialization complete: " + books.size() + " books seeded.");
    }

    private Category cat(String name) {
        return categoryRepository.findByName(name).orElseThrow();
    }

    private Book b(String title, String author, String description,
                   String price, Category category, String format,
                   double rating, int sells, String publisher, String aboutAuthor,
                   boolean featured, boolean bestseller, boolean newLaunch) {
        Book bk = new Book();
        bk.setTitle(title);
        bk.setAuthor(author);
        bk.setDescription(description);
        bk.setPrice(new BigDecimal(price));
        bk.setCategory(category);
        bk.setFormat(format);
        bk.setLanguage("English");
        bk.setRating(rating);
        bk.setSells(sells);
        bk.setPublisher(publisher);
        bk.setAboutAuthor(aboutAuthor);
        bk.setIsFeatured(featured);
        bk.setIsBestseller(bestseller);
        bk.setIsNewLaunch(newLaunch);
        return bk;
    }

    /** Creates the default admin login the first time the app runs. */
    private void createAdminIfMissing() {
        if (userRepository.existsByEmail(adminEmail)) return;
        User admin = new User();
        admin.setUsername("Admin");
        admin.setEmail(adminEmail);
        admin.setPassword(passwordEncoder.encode(adminPassword));
        admin.setRole("ADMIN");
        admin.setGiftPoints(0);
        userRepository.save(admin);
        System.out.println("Default admin created -> " + adminEmail + " / " + adminPassword);
    }
}
