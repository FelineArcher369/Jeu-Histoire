// ============================================================
// BANQUE DE 36 QUESTIONS (12 G1, 12 H1, 12 H2)
// ============================================================
globalThis.QUESTION_BANK = [
    // --- G1 : LA MÉTROPOLISATION ---
    {
        id: 'g1_1', theme: 'G1', themeLabel: 'G1 • Métropolisation',
        question: "Depuis quelle année la moitié de la population mondiale vit-elle en ville ?",
        options: ["2007", "1995", "2018", "1982"],
        correct: 0,
        explanation: "Depuis 2007, plus de 50 % de la population mondiale vit en ville : c'est un cap majeur de la transition urbaine."
    },
    {
        id: 'g1_2', theme: 'G1', themeLabel: 'G1 • Métropolisation',
        question: "Comment appelle-t-on le passage d'une population majoritairement rurale à majoritairement urbaine ?",
        options: ["La transition urbaine", "La périurbanisation", "La gentrification", "L'étalement urbain"],
        correct: 0,
        explanation: "La transition urbaine désigne le passage d'une majorité vivant à la campagne à une majorité vivant en ville."
    },
    {
        id: 'g1_3', theme: 'G1', themeLabel: 'G1 • Métropolisation',
        question: "Quelle est la définition de la « gentrification » ?",
        options: [
            "Transformation de quartiers populaires proches du centre en quartiers réservés aux populations aisées",
            "Juxtaposition de quartiers riches et de quartiers pauvres",
            "Développement de bidonvilles à la périphérie des villes du Sud",
            "Concentration des sièges sociaux dans le quartier d'affaires"
        ],
        correct: 0,
        explanation: "La gentrification correspond au fait que des quartiers proches du centre deviennent progressivement réservés aux plus riches."
    },
    {
        id: 'g1_4', theme: 'G1', themeLabel: 'G1 • Métropolisation',
        question: "Qu'est-ce que la « périurbanisation » ?",
        options: [
            "L'étalement urbain dans les bourgs ruraux situés autour d'une ville",
            "La rénovation complète d'un centre historique",
            "La concentration des voies de circulation vers une métropole",
            "La perte d'habitants dans une ville désindustrialisée"
        ],
        correct: 0,
        explanation: "La périurbanisation est l'étalement urbain qui atteint les bourgs ruraux situés autour d'une ville (comme autour d'Angers)."
    },
    {
        id: 'g1_5', theme: 'G1', themeLabel: 'G1 • Métropolisation',
        question: "Qu'est-ce que la « ségrégation socio-spatiale » ?",
        options: [
            "La juxtaposition de quartiers riches et de quartiers pauvres",
            "La coopération entre deux métropoles voisines",
            "Le développement des mobilités douces en centre-ville",
            "La spécialisation d'une ville dans les fonctions culturelles"
        ],
        correct: 0,
        explanation: "La ségrégation socio-spatiale traduit la fragmentation de la ville avec des quartiers riches et pauvres nettement séparés."
    },
    {
        id: 'g1_6', theme: 'G1', themeLabel: 'G1 • Métropolisation',
        question: "Dans le tableau comparatif, quel type de métropole représente New York (22 M d'hab., 1ère bourse mondiale, ONU) ?",
        options: ["« Ville Globale »", "« Ville mondiale »", "Métropole régionale", "Métropole nationale"],
        correct: 0,
        explanation: "New York est classée « Ville Globale » grâce à ses fonctions de commandement à l'échelle planétaire (Wall Street, ONU, 3 aéroports)."
    },
    {
        id: 'g1_7', theme: 'G1', themeLabel: 'G1 • Métropolisation',
        question: "Quel type de métropole représente Angers (400 000 hab., dominée par Nantes) ?",
        options: ["Métropole en devenir", "Métropole régionale", "Métropole nationale", "« Ville mondiale »"],
        correct: 0,
        explanation: "Angers est une métropole en devenir : faible connexion mondiale directe, domination nantaise, volonté de créer un quartier d'affaires près de la gare."
    },
    {
        id: 'g1_8', theme: 'G1', themeLabel: 'G1 • Métropolisation',
        question: "Quel type de métropole représente Rio de Janeiro (12 M d'hab., patrimoine architectural, carnaval/JO) ?",
        options: ["« Ville mondiale »", "« Ville Globale »", "Métropole en devenir", "Métropole nationale"],
        correct: 0,
        explanation: "Rio est une « Ville mondiale » qui mise surtout sur son patrimoine, son influence culturelle et son attractivité touristique (carnaval, JO)."
    },
    {
        id: 'g1_9', theme: 'G1', themeLabel: 'G1 • Métropolisation',
        question: "Quelle métropole est citée comme exemple de ville en déclin économique à cause de la désindustrialisation ?",
        options: ["Détroit", "Dubaï", "Mumbai", "Nairobi"],
        correct: 0,
        explanation: "Détroit illustre le déclin économique lié à la désindustrialisation et à la perte d'activités d'une ancienne métropole puissante."
    },
    {
        id: 'g1_10', theme: 'G1', themeLabel: 'G1 • Métropolisation',
        question: "Quelle ville est citée comme pénalisée par l'insuffisance de ses infrastructures (transport, énergie, communication) ?",
        options: ["Kinshasa", "Tokyo", "Singapour", "Londres"],
        correct: 0,
        explanation: "Kinshasa est pénalisée par des réseaux de transport, d'énergie et de communication insuffisants qui freinent son intégration économique."
    },
    {
        id: 'g1_11', theme: 'G1', themeLabel: 'G1 • Métropolisation',
        question: "Qu'appelle-t-on l'« effet Bilbao » ?",
        options: [
            "L'attractivité créée par un équipement culturel majeur comme le musée Guggenheim",
            "L'explosion démographique incontrôlée dans les bidonvilles",
            "La domination d'une capitale sur les villes secondaires voisines",
            "La concentration des aéroports internationaux dans une mégalopole"
        ],
        correct: 0,
        explanation: "Les grands équipements culturels (musées, opéras, stades) renforcent l'image d'une métropole : c'est l'« effet Bilbao » avec le musée Guggenheim."
    },
    {
        id: 'g1_12', theme: 'G1', themeLabel: 'G1 • Métropolisation',
        question: "Quelles sont les trois grandes villes qui forment la triade des villes mondiales de premier rang ?",
        options: ["Londres, New York et Tokyo", "Paris, Berlin et Rome", "New York, Shanghai et Dubaï", "Tokyo, Pékin et Séoul"],
        correct: 0,
        explanation: "Londres, New York et Tokyo forment la triade des villes mondiales de premier rang (« global cities »)."
    },

    // --- H1 : LA RÉVOLUTION ET L'EMPIRE (1789-1815) ---
    {
        id: 'h1_1', theme: 'H1', themeLabel: 'H1 • Révolution & Empire',
        question: "Quelle date correspond au Serment du Jeu de Paume ?",
        options: ["20 juin 1789", "14 juillet 1789", "4 août 1789", "26 août 1789"],
        correct: 0,
        explanation: "Le 20 juin 1789, les députés du Tiers État se constituent en Assemblée nationale et jurent de donner une constitution à la France."
    },
    {
        id: 'h1_2', theme: 'H1', themeLabel: 'H1 • Révolution & Empire',
        question: "Que se passe-t-il dans la nuit du 4 août 1789 ?",
        options: ["L'abolition des privilèges", "La prise de la Bastille", "L'adoption de la DDHC", "La fuite du roi à Varennes"],
        correct: 0,
        explanation: "Dans la nuit du 4 août 1789, la noblesse et le clergé renoncent à leurs privilèges : c'est la suppression des ordres."
    },
    {
        id: 'h1_3', theme: 'H1', themeLabel: 'H1 • Révolution & Empire',
        question: "Quand la Déclaration des Droits de l'Homme et du Citoyen (DDHC) est-elle adoptée ?",
        options: ["26 août 1789", "20 juin 1789", "14 juillet 1790", "22 septembre 1792"],
        correct: 0,
        explanation: "Adoptée le 26 août 1789 par l'Assemblée nationale, la DDHC affirme la liberté, l'égalité et la souveraineté nationale."
    },
    {
        id: 'h1_4', theme: 'H1', themeLabel: 'H1 • Révolution & Empire',
        question: "Quelle femme politique révolutionnaire tenait un salon célèbre et conseillait son mari ministre, avant d'être exécutée en nov. 1793 ?",
        options: ["Madame Roland", "Olympe de Gouges", "Marie-Antoinette", "Charlotte Corday"],
        correct: 0,
        explanation: "Madame Roland tenait un salon politique influent, conseillait son mari ministre de l'Intérieur et fut exécutée par les Montagnards en novembre 1793."
    },
    {
        id: 'h1_5', theme: 'H1', themeLabel: 'H1 • Révolution & Empire',
        question: "Quelle femme revendique les droits politiques pour les femmes, contrairement à Madame Roland ?",
        options: ["Olympe de Gouges", "Madame Roland", "Madame de Staël", "Louise Michel"],
        correct: 0,
        explanation: "Contrairement à Madame Roland qui accepte le refus des droits politiques aux femmes, Olympe de Gouges les revendique activement."
    },
    {
        id: 'h1_6', theme: 'H1', themeLabel: 'H1 • Révolution & Empire',
        question: "Quand la République est-elle instaurée par la Convention nationale ?",
        options: ["22 septembre 1792", "10 août 1792", "21 janvier 1793", "14 juillet 1790"],
        correct: 0,
        explanation: "La Convention nationale vote l'abolition de la monarchie et instaure la République le 22 septembre 1792."
    },
    {
        id: 'h1_7', theme: 'H1', themeLabel: 'H1 • Révolution & Empire',
        question: "Quelle victoire militaire du 20 septembre 1792 éloigne provisoirement la menace étrangère ?",
        options: ["Valmy", "Austerlitz", "Waterloo", "Jemappes"],
        correct: 0,
        explanation: "La victoire décisive de Valmy (20 septembre 1792) éloigne provisoirement la menace étrangère et galvanise les députés républicains."
    },
    {
        id: 'h1_8', theme: 'H1', themeLabel: 'H1 • Révolution & Empire',
        question: "Quel est le nom de la période de répression menée par Robespierre et le Comité de salut public (1793-1794) ?",
        options: ["La Terreur", "Le Directoire", "La Grande Peur", "Le Consulat"],
        correct: 0,
        explanation: "La Terreur est mise en place pour sauver la République des ennemis intérieurs et extérieurs, avec le Comité de salut public et la loi des suspects."
    },
    {
        id: 'h1_9', theme: 'H1', themeLabel: 'H1 • Révolution & Empire',
        question: "Par quel coup d'État Napoléon Bonaparte prend-il le pouvoir en novembre 1799 ?",
        options: ["Le 18 brumaire", "Le 9 thermidor", "Le 10 août", "Le 4 août"],
        correct: 0,
        explanation: "Le coup d'État du 18 brumaire (novembre 1799) met fin au Directoire et installe le Consulat dirigé par Bonaparte."
    },
    {
        id: 'h1_10', theme: 'H1', themeLabel: 'H1 • Révolution & Empire',
        question: "En quelle année le Code civil est-il promulgué ?",
        options: ["1804", "1799", "1801", "1815"],
        correct: 0,
        explanation: "Promulgué en mars 1804, le Code civil unifie les lois françaises et garantit l'égalité devant la loi, le droit de propriété et la laïcité de l'État."
    },
    {
        id: 'h1_11', theme: 'H1', themeLabel: 'H1 • Révolution & Empire',
        question: "Quel accord signé en 1801 avec le pape rétablit le catholicisme comme religion majoritaire tout en garantissant la liberté religieuse ?",
        options: ["Le Concordat", "La Charte constitutionnelle", "Le traité de Vienne", "La Sainte-Alliance"],
        correct: 0,
        explanation: "Le Concordat de 1801 réconcilie la France et le pape après la confiscation des biens de l'Église pendant la Révolution."
    },
    {
        id: 'h1_12', theme: 'H1', themeLabel: 'H1 • Révolution & Empire',
        question: "Quelle défaite militaire entraîne la chute définitive de Napoléon en juin 1815 ?",
        options: ["Waterloo", "Navarin", "Valmy", "Leipzig"],
        correct: 0,
        explanation: "La défaite écrasante de Waterloo en juin 1815 met fin aux Cent-Jours et entraîne la chute définitive de Napoléon."
    },

    // --- H2 : L'EUROPE ENTRE RESTAURATION ET RÉVOLUTIONS (1814-1848) ---
    {
        id: 'h2_1', theme: 'H2', themeLabel: 'H2 • Restauration & Révolutions',
        question: "Quel texte fondamental promulgué par Louis XVIII en 1814 instaure une monarchie constitutionnelle limitée ?",
        options: ["La Charte constitutionnelle", "La DDHC", "Le Code civil", "Le protocole de Londres"],
        correct: 0,
        explanation: "La Charte constitutionnelle de 1814 est un compromis entre monarchie absolue et acquis de 1789 (bicamérisme, suffrage censitaire)."
    },
    {
        id: 'h2_2', theme: 'H2', themeLabel: 'H2 • Restauration & Révolutions',
        question: "Quel ministre autrichien préside le Congrès de Vienne (sept. 1814 – juin 1815) ?",
        options: ["Metternich", "Talleyrand", "Necker", "Ferdinand VII"],
        correct: 0,
        explanation: "Le ministre autrichien Metternich, résolument conservateur, préside le Congrès de Vienne pour restaurer l'ordre monarchique européen."
    },
    {
        id: 'h2_3', theme: 'H2', themeLabel: 'H2 • Restauration & Révolutions',
        question: "Quel est le but des « États tampons » créés au Congrès de Vienne (Pays-Bas, Piémont-Sardaigne) ?",
        options: [
            "Se protéger d'une nouvelle attaque française et limiter les ambitions territoriales",
            "Favoriser l'indépendance de la Pologne et de la Grèce",
            "Accorder le suffrage universel aux peuples européens",
            "Diffuser le Code civil napoléonien"
        ],
        correct: 0,
        explanation: "Des États tampons comme le Royaume des Pays-Bas et le Piémont-Sardaigne sont renforcés aux frontières françaises pour contenir toute nouvelle agression."
    },
    {
        id: 'h2_4', theme: 'H2', themeLabel: 'H2 • Restauration & Révolutions',
        question: "Quels trois pays signent la Sainte-Alliance en septembre 1815 ?",
        options: [
            "La Russie, l'Autriche et la Prusse",
            "La France, l'Angleterre et l'Espagne",
            "La Russie, la Grande-Bretagne et la France",
            "L'Autriche, l'Italie et la Prusse"
        ],
        correct: 0,
        explanation: "En septembre 1815, la Russie, l'Autriche et la Prusse signent la Sainte-Alliance pour réprimer toute insurrection libérale ou nationale."
    },
    {
        id: 'h2_5', theme: 'H2', themeLabel: 'H2 • Restauration & Révolutions',
        question: "Quelle idéologie réclame plus de libertés politiques et individuelles ainsi qu'une constitution ?",
        options: ["Le libéralisme", "Le nationalisme", "L'absolutisme", "La légitimité"],
        correct: 0,
        explanation: "Le libéralisme réclame plus de libertés politiques et individuelles ainsi qu'une constitution pour limiter le pouvoir royal."
    },
    {
        id: 'h2_6', theme: 'H2', themeLabel: 'H2 • Restauration & Révolutions',
        question: "Quelle idéologie défend le droit des peuples à disposer d'eux-mêmes ?",
        options: ["Le nationalisme", "Le libéralisme", "Le conservatisme", "Le suffrage censitaire"],
        correct: 0,
        explanation: "Le nationalisme défend le droit des peuples à disposer d'eux-mêmes et à former un État indépendant."
    },
    {
        id: 'h2_7', theme: 'H2', themeLabel: 'H2 • Restauration & Révolutions',
        question: "Quelle société secrète italienne conteste l'absolutisme et l'influence autrichienne dans les années 1820 ?",
        options: ["Les Carbonari", "La Filikí Etería", "Les Montagnards", "Les Girondins"],
        correct: 0,
        explanation: "Les Carbonari étaient des sociétés secrètes italiennes luttant contre l'absolutisme et l'occupation autrichienne."
    },
    {
        id: 'h2_8', theme: 'H2', themeLabel: 'H2 • Restauration & Révolutions',
        question: "Quel général espagnol échoue à renverser Ferdinand VII en 1831 et est exécuté sur les plages de Malaga ?",
        options: ["José María Torrijos", "Othon Ier", "Metternich", "Talleyrand"],
        correct: 0,
        explanation: "Le général José María Torrijos voulait rétablir la Constitution libérale de Cadix ; trahi, il est exécuté sans procès à Malaga en 1831."
    },
    {
        id: 'h2_9', theme: 'H2', themeLabel: 'H2 • Restauration & Révolutions',
        question: "Quelle organisation secrète a préparé la révolte grecque contre l'Empire ottoman en 1821 ?",
        options: ["La Filikí Etería", "Les Carbonari", "La Sainte-Alliance", "Le Comité de salut public"],
        correct: 0,
        explanation: "La Filikí Etería a préparé le soulèvement grec contre l'Empire ottoman qui débute le 25 mars 1821."
    },
    {
        id: 'h2_10', theme: 'H2', themeLabel: 'H2 • Restauration & Révolutions',
        question: "Quelle bataille navale de 1827 marque le tournant décisif de la guerre d'indépendance grecque ?",
        options: ["La bataille de Navarin", "La bataille de Waterloo", "Le massacre de Chios", "La bataille de Valmy"],
        correct: 0,
        explanation: "En 1827, à Navarin, la flotte alliée (France, Grande-Bretagne, Russie) détruit la flotte ottomane et égyptienne."
    },
    {
        id: 'h2_11', theme: 'H2', themeLabel: 'H2 • Restauration & Révolutions',
        question: "Quel accord de 1830 reconnaît officiellement l'indépendance de la Grèce ?",
        options: ["Le protocole de Londres", "Le Congrès de Vienne", "La Charte de 1814", "Le Concordat"],
        correct: 0,
        explanation: "Le protocole de Londres (1830) reconnaît officiellement l'indépendance de la Grèce, première fissure majeure de l'ordre de Vienne."
    },
    {
        id: 'h2_12', theme: 'H2', themeLabel: 'H2 • Restauration & Révolutions',
        question: "Qui devient le premier roi de la Grèce indépendante en 1832 ?",
        options: ["Othon Ier, prince bavarois", "Louis XVIII", "Ferdinand VII", "Metternich"],
        correct: 0,
        explanation: "En 1832, la Grèce devient une monarchie avec le prince bavarois Othon Ier comme premier roi."
    }
];

function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

// Mêmes règles sur cet appareil et dans le salon Cloudflare.
function team(name) {
    return {
        name, score: 0, streak: 0, bestStreak: 0, correctCount: 0, answeredCount: 0,
        joker5050: true, jokerSkip: true
    };
}

function themeStats() {
    return { G1: { asked: 0, correct: 0 }, H1: { asked: 0, correct: 0 }, H2: { asked: 0, correct: 0 } };
}

function recordAnswer(game, question, correct, elapsedMs) {
    const player = game.players[game.activePlayerIndex];
    player.answeredCount++;
    game.themeStats[question.theme].asked++;
    if (!correct) {
        player.streak = 0;
        game.errors.push({
            themeLabel: question.themeLabel, question: question.question,
            correctAnswer: question.options[question.correct],
            explanation: question.explanation, playerName: player.name
        });
        return { gained: 0, multiplier: 1 };
    }
    player.correctCount++;
    player.streak++;
    player.bestStreak = Math.max(player.bestStreak, player.streak);
    game.themeStats[question.theme].correct++;
    const bonus = Math.max(0, Math.round(50 - Math.max(0, elapsedMs) / 400));
    const multiplier = player.streak >= 5 ? 3 : player.streak >= 3 ? 2 : 1;
    const gained = (100 + bonus) * multiplier;
    player.score += gained;
    return { gained, multiplier };
}

globalThis.Quiz = { team, shuffle, themeStats, recordAnswer };
