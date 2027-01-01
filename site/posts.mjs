// The owner's own blog: one real move from Berlin to Cologne. Written in the first person, in short sentences.
// cover: the story and the moment of its film that is the picture of the post.
// Every price has a link to the page it comes from. tests/blog.test.mjs compares the five languages.
const TAKT = 'https://www.takt-umzuege.de/koeln/', BU = 'https://www.berlinerumzuege.de/umzuege-deutschland/umzug-berlin-koeln/', FLIX = 'https://www.flixtrain.de/service/gepaeck', STORE = 'https://www.immowelt.de/ratgeber/umziehen/moebeleinlagerung';
const JOBS = 'https://onlinemarketing.de/karriere/human-resources/weniger-einstiegsjobs-rueckgang-seit-2022', WHY = 'https://www.personalwirtschaft.de/news/recruiting/einstiegsjobs-brechen-ein-und-ki-ist-nicht-die-hauptursache-209302/';

/** An invitation under the story of the week, another one every day. */
export const LINES = {
  en: ['Berlin to Cologne. One van. Your stuff and mine.', 'A sofa doesn’t fit on the train. It fits in our van.', 'Got ten boxes? Put them next to mine.', 'Why pay for a half-empty van?', 'Too far to cycle. Put the bike in the van.', 'Nobody should carry a washing machine alone.', 'Leaving Berlin? So am I.', '576 kilometers to Cologne. Let’s split them.', 'Pick a day. Maybe it’s my day too.', 'Asking friends is hard. Ask me.', 'Just a lamp and a plant? Small stuff is welcome.', 'No driver’s license? Same here.', 'One van. Two people. One bill to split.', 'A bed is too big for the train. Not for a van.'],
  de: ['Von Berlin nach Köln. Ein Wagen. Ihre Sachen und meine.', 'Ein Sofa passt nicht in den Zug. In unseren Wagen schon.', 'Zehn Kartons? Stellen Sie sie neben meine.', 'Warum einen halb leeren Wagen bezahlen?', 'Zu weit zum Radeln. Das Rad kommt in den Wagen.', 'Niemand sollte eine Waschmaschine allein tragen.', 'Sie ziehen weg aus Berlin? Ich auch.', '576 Kilometer bis Köln. Teilen wir sie uns.', 'Nennen Sie einen Tag. Vielleicht ist es auch meiner.', 'Freunde fragen ist schwer. Fragen Sie mich.', 'Nur eine Lampe und eine Pflanze? Auch Kleines darf mit.', 'Kein Führerschein? Ich auch nicht.', 'Ein Wagen. Zwei Leute. Eine Rechnung zum Teilen.', 'Ein Bett ist zu groß für den Zug. Nicht für einen Wagen.'],
  es: ['De Berlín a Colonia. Una furgoneta. Sus cosas y las mías.', 'Un sofá no cabe en el tren. En nuestra furgoneta, sí.', '¿Diez cajas? Póngalas junto a las mías.', '¿Por qué pagar una furgoneta medio vacía?', 'Muy lejos para ir en bici. Que vaya en la furgoneta.', 'Nadie debería cargar solo con una lavadora.', '¿Se va de Berlín? Yo también.', '576 kilómetros hasta Colonia. Vamos a compartirlos.', 'Diga un día. Quizá también sea el mío.', 'Pedírselo a los amigos cuesta. Pídamelo a mí.', '¿Solo una lámpara y una planta? Lo pequeño también cabe.', '¿Sin carné de conducir? Yo tampoco tengo.', 'Una furgoneta. Dos personas. Una factura a medias.', 'Una cama es demasiado grande para el tren. Para una furgoneta, no.'],
  fr: ['De Berlin à Cologne. Un camion. Vos affaires et les miennes.', 'Un canapé n’entre pas dans le train. Dans notre camion, si.', 'Dix cartons ? Posez-les à côté des miens.', 'Pourquoi payer un camion à moitié vide ?', 'Trop loin à vélo. Mettez le vélo dans le camion.', 'Personne ne devrait porter seul un lave-linge.', 'Vous quittez Berlin ? Moi aussi.', '576 kilomètres jusqu’à Cologne. Partageons-les.', 'Choisissez un jour. C’est peut-être aussi le mien.', 'Demander à des amis, c’est dur. Demandez-moi.', 'Juste une lampe et une plante ? Les petites choses aussi.', 'Pas de permis ? Moi non plus.', 'Un camion. Deux personnes. Une facture à partager.', 'Un lit est trop grand pour le train. Pas pour un camion.'],
  ar: ['من برلين إلى كولونيا. شاحنة واحدة لأغراضك وأغراضي.', 'الأريكة لا تدخل القطار، لكنها تدخل شاحنتنا.', 'عشر كراتين؟ مكانها بجانب كراتيني.', 'لماذا ندفع ثمن شاحنة نصف فارغة؟', 'المسافة طويلة على الدراجة. مكانها في الشاحنة.', 'لا ينبغي لأحد أن يحمل غسالة وحده.', 'مغادرة برلين؟ وأنا أيضًا.', '576 كيلومترًا إلى كولونيا. فلنتقاسمها.', 'ما اليوم المناسب؟ ربما هو يومي أيضًا.', 'طلب المساعدة من الأصدقاء صعب. اسألني أنا.', 'مصباح ونبتة فقط؟ الأغراض الصغيرة مرحب بها.', 'بلا رخصة قيادة؟ وأنا كذلك.', 'شاحنة واحدة. شخصان. فاتورة واحدة نتقاسمها.', 'السرير أكبر من القطار، وليس أكبر من الشاحنة.'],
};
/** The words around the story of the week, on the page with all stories and on the blog's own page. */
export const WORDS = {
  en: { nav: 'Blog', title: 'Blog: my move from Berlin to Cologne | Bundlemove', h1: 'My move from Berlin to Cologne', desc: 'A personal blog about moving from Berlin to Cologne with little money and no driver’s license, and about sharing one van with other people.', lead: 'I built Bundlemove because I have to move too. Here I write down how it goes. The bad parts as well.', by: 'By the person behind Bundlemove', week: 'Story of the week, since', made: 'The stories are made up. But things like this really do go wrong on moves.', stories: 'All 52 stories', slug: 'moving-stories', st_title: '52 moving stories: what goes wrong on moving day | Bundlemove', st_h1: '52 short stories about moving day', st_desc: 'Stuck sofas, missing vans, prices that double. 52 made-up stories as little films about what really goes wrong on a move, each with one tip that helps.', st_lead: 'Every week, one of these little films is the story of the week on my blog. I made all of them up, and nobody in them is real. But these things really do go wrong on moves. So every story ends with a tip.', say: 'I’m moving from Berlin to Cologne. Put your things in the same van, and we split the price. Bundlemove writes to the movers.', go: 'Come with me', mail: 'Write to me', alt: 'Picture made of dots: {x}', all: 'All posts', subject: 'Berlin to Cologne: let’s share a van', text: 'Hi,\n\nI’m moving from Berlin to Cologne too.\n\nWhat I have: \nDistrict in Berlin: \nDistrict in Cologne: \nDays that work: \n' },
  de: { nav: 'Blog', title: 'Blog: Mein Umzug von Berlin nach Köln | Bundlemove', h1: 'Mein Umzug von Berlin nach Köln', desc: 'Ein persönlicher Blog über einen Umzug von Berlin nach Köln mit wenig Geld und ohne Führerschein, und über einen Wagen, den sich mehrere Leute teilen.', lead: 'Ich habe Bundlemove gebaut, weil ich selbst umziehen muss. Hier schreibe ich auf, wie es läuft. Auch das, was nicht klappt.', by: 'Von dem Menschen hinter Bundlemove', week: 'Geschichte der Woche, seit', made: 'Die Geschichten sind erfunden. Aber so etwas geht bei Umzügen wirklich schief.', stories: 'Alle 52 Geschichten', slug: 'umzugsgeschichten', st_title: '52 Umzugsgeschichten: Was am Umzugstag schiefgeht | Bundlemove', st_h1: '52 kurze Geschichten vom Umzugstag', st_desc: 'Steckengebliebene Sofas, fehlende Wagen, doppelte Preise. 52 erfundene Umzugsgeschichten als kleine Filme, jede mit einem Tipp, der beim Umzug hilft.', st_lead: 'Jede Woche ist einer dieser kleinen Filme die Geschichte der Woche in meinem Blog. Ich habe sie alle erfunden, und niemand darin ist echt. Aber genau das geht bei Umzügen wirklich schief. Darum endet jede Geschichte mit einem Tipp.', say: 'Ich ziehe von Berlin nach Köln. Stellen Sie Ihre Sachen in denselben Wagen, und wir teilen uns den Preis. Bundlemove schreibt den Umzugsfirmen.', go: 'Kommen Sie mit', mail: 'Schreiben Sie mir', alt: 'Bild aus Punkten: {x}', all: 'Alle Beiträge', subject: 'Berlin nach Köln: Wagen teilen', text: 'Guten Tag,\n\nich ziehe auch von Berlin nach Köln.\n\nDas habe ich: \nStadtteil in Berlin: \nStadtteil in Köln: \nMögliche Tage: \n' },
  es: { nav: 'Blog', title: 'Blog: mi mudanza de Berlín a Colonia | Bundlemove', h1: 'Mi mudanza de Berlín a Colonia', desc: 'Un blog personal sobre una mudanza de Berlín a Colonia con poco dinero y sin carné de conducir, y sobre compartir una furgoneta con otras personas.', lead: 'Hice Bundlemove porque yo también tengo que mudarme. Aquí cuento cómo va. También lo que sale mal.', by: 'De la persona que hizo Bundlemove', week: 'La historia de la semana, desde el', made: 'Las historias son inventadas. Pero estas cosas salen mal de verdad en las mudanzas.', stories: 'Las 52 historias', slug: 'historias-de-mudanzas', st_title: '52 historias de mudanzas: qué sale mal ese día | Bundlemove', st_h1: '52 historias cortas sobre el día de la mudanza', st_desc: 'Sofás atascados, furgonetas que no llegan, precios que se doblan. 52 historias de mudanzas inventadas, en pequeñas películas, cada una con un consejo.', st_lead: 'Cada semana, una de estas pequeñas películas es la historia de la semana en mi blog. Las he inventado todas y nadie en ellas es real. Pero estas cosas salen mal de verdad en las mudanzas. Por eso cada historia termina con un consejo.', say: 'Me mudo de Berlín a Colonia. Ponga sus cosas en la misma furgoneta y compartimos el precio. Bundlemove escribe a las empresas de mudanzas.', go: 'Venga conmigo', mail: 'Escríbame', alt: 'Imagen hecha de puntos: {x}', all: 'Todas las entradas', subject: 'De Berlín a Colonia: compartir furgoneta', text: 'Hola:\n\nYo también me mudo de Berlín a Colonia.\n\nLo que tengo: \nBarrio en Berlín: \nBarrio en Colonia: \nDías posibles: \n' },
  fr: { nav: 'Blog', title: 'Blog : mon déménagement de Berlin à Cologne | Bundlemove', h1: 'Mon déménagement de Berlin à Cologne', desc: 'Un blog personnel sur un déménagement de Berlin à Cologne avec peu d’argent et sans permis, et sur un camion partagé avec d’autres personnes.', lead: 'J’ai créé Bundlemove parce que je dois déménager aussi. Ici, je raconte comment ça se passe. Même ce qui ne marche pas.', by: 'Par la personne qui a créé Bundlemove', week: 'L’histoire de la semaine, depuis le', made: 'Les histoires sont inventées. Mais ces choses arrivent vraiment pendant un déménagement.', stories: 'Les 52 histoires', slug: 'histoires-de-demenagement', st_title: '52 histoires de déménagement : ce qui tourne mal | Bundlemove', st_h1: '52 petites histoires de déménagement', st_desc: 'Canapés coincés, camions absents, prix doublés. 52 histoires de déménagement inventées, en petits films, chacune avec un conseil qui aide vraiment.', st_lead: 'Chaque semaine, l’un de ces petits films est l’histoire de la semaine sur mon blog. Je les ai toutes inventées, et personne n’y est réel. Mais ces choses arrivent vraiment pendant un déménagement. Chaque histoire se termine donc par un conseil.', say: 'Je déménage de Berlin à Cologne. Mettez vos affaires dans le même camion, et nous partageons le prix. Bundlemove écrit aux déménageurs.', go: 'Venez avec moi', mail: 'Écrivez-moi', alt: 'Image faite de points : {x}', all: 'Tous les articles', subject: 'De Berlin à Cologne : partager un camion', text: 'Bonjour,\n\nJe déménage aussi de Berlin à Cologne.\n\nCe que j’ai : \nQuartier à Berlin : \nQuartier à Cologne : \nJours possibles : \n' },
  ar: { nav: 'المدونة', title: 'مدونة: انتقالي من برلين إلى كولونيا | Bundlemove', h1: 'انتقالي من برلين إلى كولونيا', desc: 'مدونة شخصية عن الانتقال من برلين إلى كولونيا بميزانية صغيرة ودون رخصة قيادة، وعن مشاركة شاحنة واحدة مع أشخاص آخرين على الطريق نفسه.', lead: 'صنعت Bundlemove لأن عليّ أن أنتقل أنا أيضًا. هنا أكتب كيف تسير الأمور، حتى ما لا ينجح منها.', by: 'بقلم صاحب فكرة Bundlemove', week: 'قصة الأسبوع، منذ', made: 'القصص من الخيال، لكن هذه الأمور تحدث فعلًا عند الانتقال.', stories: 'كل القصص الـ52', slug: 'moving-stories', st_title: '52 قصة عن الانتقال: ما الذي يسوء في ذلك اليوم | Bundlemove', st_h1: '52 قصة قصيرة عن يوم الانتقال', st_desc: 'أرائك عالقة وشاحنات لا تأتي وأسعار تتضاعف. 52 قصة خيالية عن الانتقال في أفلام صغيرة، وفي نهاية كل قصة نصيحة تساعد في اليوم الكبير.', st_lead: 'كل أسبوع يصبح أحد هذه الأفلام الصغيرة قصة الأسبوع في مدونتي. كلها من خيالي، ولا أحد فيها حقيقي. لكن هذه الأمور تحدث فعلًا عند الانتقال، لذلك تنتهي كل قصة بنصيحة.', say: 'أنتقل من برلين إلى كولونيا. ضع أغراضك في الشاحنة نفسها ونتقاسم السعر. ويكتب Bundlemove إلى شركات النقل.', go: 'لننتقل معًا', mail: 'راسلني', alt: 'صورة من نقاط: {x}', all: 'كل المقالات', subject: 'من برلين إلى كولونيا: مشاركة شاحنة', text: 'مرحبًا،\n\nأنا أيضًا أنتقل من برلين إلى كولونيا.\n\nما لدي: \nالحي في برلين: \nالحي في كولونيا: \nالأيام المناسبة: \n' },
};

export const posts = [
{ id: 'join', day: '2027-01-01', cover: ['van-full-of-air', 7.98],
  en: { slug: 'berlin-to-cologne-together', title: 'Join My Move From Berlin to Cologne', desc: 'I’m moving from Berlin to Cologne. Going there too? Put your boxes and furniture in the same van, and we split what the mover charges. Here’s how.', body: `
I'm moving from Berlin to Cologne. You too? Then let's take one van.

Two people with a few things each pay for two half-empty vans. That's silly. One van is enough, and we split the bill.

Germans have a word for this: [Beiladung](guide:beiladung). Your things ride along in a van that makes the trip anyway.

## How it works

1. **Write to me.** Tell me what you have, your district and the days that work.
2. **I check if it fits.** Same way, same days, enough room.
3. **We ask movers.** [Bundlemove](page:how) writes the request. Movers tell us their price.
4. **We both decide.** You pay for the room your stuff takes. Nobody books anything before we both say yes.

## Who can come

- Students with one room
- People who start a new job in Cologne
- Anybody with one sofa, a bike or five boxes
- Movers with free space on this route

## What I need from you

A short list is enough. "Bed, desk, eight boxes, Neukölln to Ehrenfeld, any day in March." That's it.

Please don't send your street or phone number in the first email. I don't need them yet. And I use your email only for this move.

## The honest part

I can't promise a van. Maybe nobody has the same day. Then you can still use the free app and [ask movers yourself](guide:angebote).

Here's what the route costs when you share: [moving from Berlin to Cologne](page:ro-berlin-koeln).
` },
  de: { slug: 'von-berlin-nach-koeln-zusammen', title: 'Umzug Berlin Köln: Kommen Sie mit?', desc: 'Ich ziehe von Berlin nach Köln. Sie auch? Dann stellen wir Möbel und Kartons in denselben Wagen und teilen uns den Preis der Umzugsfirma. So geht es.', body: `
Ich ziehe von Berlin nach Köln. Sie auch? Dann nehmen wir einen Wagen.

Zwei Leute mit wenigen Sachen bezahlen zwei halb leere Wagen. Das ist Unsinn. Ein Wagen reicht, und wir teilen uns die Rechnung.

Das ist eine [Beiladung](guide:beiladung) von Berlin nach Köln. Ihre Sachen fahren in einem Wagen mit, der die Strecke sowieso fährt.

## So geht es

1. **Schreiben Sie mir.** Was haben Sie, aus welchem Stadtteil, und welche Tage passen?
2. **Ich sehe nach, ob es passt.** Gleicher Weg, gleiche Tage, genug Platz.
3. **Wir fragen Umzugsfirmen.** [Bundlemove](page:how) schreibt die Anfrage. Die Firmen nennen ihren Preis.
4. **Wir entscheiden beide.** Sie zahlen für den Platz, den Ihre Sachen brauchen. Niemand bucht etwas, bevor wir beide Ja sagen.

## Wer mitkommen kann

- Studierende mit einem Zimmer
- Leute, die in Köln eine neue Stelle anfangen
- Alle mit einem Sofa, einem Fahrrad oder fünf Kartons
- Umzugsfirmen mit freiem Platz auf dieser Strecke

## Was ich von Ihnen brauche

Eine kurze Liste reicht. „Bett, Schreibtisch, acht Kartons, Neukölln nach Ehrenfeld, jeder Tag im März.“ Mehr nicht.

Bitte schicken Sie in der ersten E-Mail keine Straße und keine Telefonnummer. Das brauche ich noch nicht. Und Ihre E-Mail nutze ich nur für diesen Umzug.

## Der ehrliche Teil

Ich kann keinen Wagen versprechen. Vielleicht hat niemand denselben Tag. Dann können Sie trotzdem die kostenlose App nutzen und [selbst bei Umzugsfirmen anfragen](guide:angebote).

Was die Strecke kostet, wenn man teilt, steht hier: [Umzug Berlin Köln](page:ro-berlin-koeln).
` },
  es: { slug: 'de-berlin-a-colonia-juntos', title: 'Mudanza de Berlín a Colonia: ¿viene conmigo?', desc: 'Me mudo de Berlín a Colonia. ¿Usted también? Ponemos muebles y cajas en la misma furgoneta y compartimos lo que cobra la empresa. Así funciona.', body: `
Me mudo de Berlín a Colonia. ¿Usted también? Entonces tomemos una sola furgoneta.

Dos personas con pocas cosas pagan dos furgonetas medio vacías. No tiene sentido. Una basta, y compartimos la factura.

En Alemania esto se llama [Beiladung](guide:beiladung). Sus cosas viajan en una furgoneta que hace el trayecto de todos modos.

## Cómo funciona

1. **Escríbame.** Dígame qué tiene, su barrio y qué días le sirven.
2. **Miro si encaja.** Mismo camino, mismos días, espacio suficiente.
3. **Preguntamos a las empresas.** [Bundlemove](page:how) redacta la solicitud. Las empresas dicen su precio.
4. **Decidimos los dos.** Usted paga el espacio que ocupan sus cosas. Nadie reserva nada hasta que los dos digamos que sí.

## Quién puede venir

- Estudiantes con una habitación
- Personas que empiezan un trabajo nuevo en Colonia
- Cualquiera con un sofá, una bici o cinco cajas
- Empresas de mudanzas con espacio libre en esta ruta

## Qué necesito de usted

Basta una lista corta. «Cama, escritorio, ocho cajas, de Neukölln a Ehrenfeld, cualquier día de marzo.» Nada más.

Por favor, no envíe su calle ni su teléfono en el primer correo. Todavía no los necesito. Y uso su correo solo para esta mudanza.

## La parte sincera

No puedo prometer una furgoneta. Quizá nadie tenga el mismo día. Entonces puede usar igualmente la aplicación gratuita y [preguntar usted a las empresas](guide:angebote).

Aquí está lo que cuesta la ruta cuando se comparte: [mudanza de Berlín a Colonia](page:ro-berlin-koeln).
` },
  fr: { slug: 'de-berlin-a-cologne-ensemble', title: 'Déménager de Berlin à Cologne : venez avec moi', desc: 'Je déménage de Berlin à Cologne. Vous aussi ? Mettons meubles et cartons dans le même camion et partageons le prix du déménageur. Voici comment.', body: `
Je déménage de Berlin à Cologne. Vous aussi ? Alors prenons un seul camion.

Deux personnes avec peu d’affaires paient deux camions à moitié vides. C’est absurde. Un camion suffit, et nous partageons la facture.

En Allemagne, cela s’appelle [Beiladung](guide:beiladung). Vos affaires voyagent dans un camion qui fait le trajet de toute façon.

## Comment ça marche

1. **Écrivez-moi.** Dites-moi ce que vous avez, votre quartier et les jours possibles.
2. **Je regarde si ça va.** Même trajet, mêmes jours, assez de place.
3. **Nous demandons aux déménageurs.** [Bundlemove](page:how) rédige la demande. Les entreprises donnent leur prix.
4. **Nous décidons tous les deux.** Vous payez la place que prennent vos affaires. Personne ne réserve avant que nous ayons tous les deux dit oui.

## Qui peut venir

- Les étudiants avec une chambre
- Les personnes qui commencent un nouveau travail à Cologne
- Toute personne avec un canapé, un vélo ou cinq cartons
- Les déménageurs qui ont de la place sur ce trajet

## Ce qu’il me faut

Une courte liste suffit. « Lit, bureau, huit cartons, de Neukölln à Ehrenfeld, n’importe quel jour en mars. » C’est tout.

N’envoyez pas votre rue ni votre téléphone dans le premier e-mail. Je n’en ai pas encore besoin. Et votre e-mail ne me sert que pour ce déménagement.

## La partie honnête

Je ne peux pas promettre un camion. Peut-être que personne n’a le même jour. Vous pouvez quand même utiliser l’application gratuite et [demander vous-même aux déménageurs](guide:angebote).

Voici ce que coûte le trajet quand on partage : [déménager de Berlin à Cologne](page:ro-berlin-koeln).
` },
  ar: { slug: 'berlin-to-cologne-together', title: 'الانتقال من برلين إلى كولونيا: لننتقل معًا', desc: 'أنتقل من برلين إلى كولونيا. وأنت أيضًا؟ لنضع الأثاث والكراتين في شاحنة واحدة ونتقاسم السعر الذي تطلبه شركة النقل. هكذا تسير الأمور.', body: `
أنتقل من برلين إلى كولونيا. وأنت أيضًا؟ لنأخذ إذن شاحنة واحدة.

شخصان لدى كل منهما أغراض قليلة يدفعان ثمن شاحنتين نصف فارغتين. هذا غير منطقي. شاحنة واحدة تكفي، ونتقاسم الفاتورة.

لهذا اسم في ألمانيا: [Beiladung](guide:beiladung). تسافر الأغراض في شاحنة تقطع الطريق على أي حال.

## كيف تسير الأمور

1. **راسلني.** ما الأغراض، وما الحي، وما الأيام المناسبة؟
2. **أنظر إن كان الأمر مناسبًا.** الطريق نفسه، والأيام نفسها، ومكان كافٍ.
3. **نسأل شركات النقل.** يكتب [Bundlemove](page:how) الطلب، وتذكر الشركات أسعارها.
4. **نقرر معًا.** الدفع يكون بقدر المكان الذي تشغله الأغراض. ولا يحجز أحد شيئًا قبل موافقتنا نحن الاثنين.

## من يمكنه المشاركة

- طلاب لديهم غرفة واحدة
- من يبدأ عملًا جديدًا في كولونيا
- كل من لديه أريكة أو دراجة أو خمس كراتين
- شركات نقل لديها مكان فارغ على هذا الطريق

## ما الذي أحتاج إليه

تكفي قائمة قصيرة. «سرير ومكتب وثماني كراتين، من نويكولن إلى إيرنفيلد، أي يوم في مارس.» لا أكثر.

أرجو عدم إرسال اسم الشارع أو رقم الهاتف في الرسالة الأولى. لا أحتاج إليهما بعد. وأستخدم بريدك لهذا الانتقال فقط.

## الجزء الصريح

لا أستطيع أن أعد بشاحنة. فربما لا يناسب اليوم نفسه أحدًا. وعندها يبقى التطبيق المجاني متاحًا، ويمكن [سؤال شركات النقل مباشرة](guide:angebote).

وهذه تكلفة الطريق عند المشاركة: [الانتقال من برلين إلى كولونيا](page:ro-berlin-koeln).
` } },
{ id: 'why', day: '2027-01-01', cover: ['price-that-grew', 3.62],
  en: { slug: 'why-i-built-bundlemove', title: 'Why I Built Bundlemove', desc: 'Movers are expensive, the train only takes bags, and I have no driver’s license. So I built a free app that helps people share one van.', body: `
I'm moving from Berlin to Cologne. It should be easy. It isn't.

First, the movers. One company says this route [starts at about 900 euros](${TAKT}). Another one says [1,300 to 1,900 euros](${BU}) for a two-room flat. That's a lot of money for my few things.

Then the FlixTrain. The ticket is cheap. But you get [one small bag and one small suitcase](${FLIX}). You can pay for one more piece. That's it. A mattress isn't a suitcase.

So store it all and wait? Small storage units often cost [15 to 40 euros per square meter a month](${STORE}). Take five square meters. That's 75 to 200 euros. Every month. And my stuff still isn't in Cologne.

I could rent a van. But I don't have a driver's license.

So that leaves my friends. And I can't ask them. It's too heavy, the stuff and the favor. Somebody drives 576 kilometers, carries my things up the stairs and drives back. I don't want to do that to a friend.

**Then I thought about the other people.** Somebody else in Berlin is going to Cologne too. Same road. Same problem. Same high price. So why does everybody pay for their own van?

That's why I built [Bundlemove](page:home). You write down what you have. The app finds movers near you and writes the request. Only movers name a price. And if two people go the same way, they share one van and split the bill. It's free.

I hope it helps people who have to count their money in 2027. Students. People in their first job. People who just lost one. Ads for entry-level jobs in Germany [fell by more than two thirds since 2022](${JOBS}). A lot of people blame AI. The job site that counted them says [the weak economy is the main reason](${WHY}). Either way, the rent is due. And so is the move.

I can't fix the job market. But two people can share a van. That part is easy.

Now the bad part. Bundlemove is new. Not many people know it yet. So it can take a while until two moves fit.

Somebody has to go first. So I'm starting with my own stuff. Are you in Berlin and going to Cologne? [Come with me](post:join).
` },
  de: { slug: 'warum-ich-bundlemove-gebaut-habe', title: 'Warum ich Bundlemove gebaut habe', desc: 'Umzugsfirmen sind teuer, der Zug nimmt nur Taschen mit, und ich habe keinen Führerschein. Also habe ich eine kostenlose App zum Teilen eines Wagens gebaut.', body: `
Ich ziehe von Berlin nach Köln. Das sollte einfach sein. Ist es nicht.

Erst die Umzugsfirmen. Eine Firma schreibt, diese Strecke [beginnt bei etwa 900 Euro](${TAKT}). Eine andere nennt [1.300 bis 1.900 Euro](${BU}) für eine Wohnung mit zwei Zimmern. Das ist viel Geld für meine paar Sachen.

Dann der FlixTrain. Das Ticket ist billig. Aber mitnehmen darf man [eine kleine Tasche und einen kleinen Koffer](${FLIX}). Ein weiteres Gepäckstück kostet extra. Das war es. Eine Matratze ist kein Koffer.

Also alles einlagern und warten? Kleine Lagerräume kosten oft [15 bis 40 Euro je Quadratmeter im Monat](${STORE}). Bei fünf Quadratmetern sind das 75 bis 200 Euro. Jeden Monat. Und meine Sachen sind immer noch nicht in Köln.

Ich könnte einen Transporter mieten. Aber ich habe keinen Führerschein.

Bleiben meine Freunde. Und die kann ich nicht fragen. Es ist zu schwer, das Zeug und der Gefallen. Da fährt jemand 576 Kilometer, trägt meine Sachen die Treppe hoch und fährt zurück. Das will ich niemandem antun.

**Dann habe ich an die anderen gedacht.** Noch jemand in Berlin zieht nach Köln. Gleicher Weg. Gleiches Problem. Gleicher hoher Preis. Warum bezahlt dann jeder einen eigenen Wagen?

Deshalb habe ich [Bundlemove](page:home) gebaut. Sie schreiben auf, was Sie haben. Die App findet Umzugsfirmen in Ihrer Nähe und schreibt die Anfrage. Preise nennen nur die Firmen. Und wenn zwei Leute denselben Weg haben, teilen sie sich einen Wagen und die Rechnung. Das ist kostenlos.

Ich hoffe, es hilft Leuten, die 2027 aufs Geld achten müssen. Studierenden. Leuten in der ersten Stelle. Leuten, die ihre gerade verloren haben. Anzeigen für Einstiegsjobs in Deutschland sind [seit 2022 um mehr als zwei Drittel gesunken](${JOBS}). Viele geben der KI die Schuld. Die Jobbörse, die nachgezählt hat, sagt: [Der Hauptgrund ist die schwache Wirtschaft](${WHY}). So oder so, die Miete ist fällig. Und der Umzug auch.

Den Arbeitsmarkt kann ich nicht reparieren. Aber zwei Leute können sich einen Wagen teilen. Das ist der einfache Teil.

Jetzt der schlechte Teil. Bundlemove ist neu. Noch kennen es nicht viele. Es kann also dauern, bis zwei Umzüge zusammenpassen.

Jemand muss anfangen. Also fange ich mit meinen eigenen Sachen an. Sind Sie in Berlin und ziehen nach Köln? [Kommen Sie mit](post:join).
` },
  es: { slug: 'por-que-hice-bundlemove', title: 'Por qué hice Bundlemove', desc: 'Las mudanzas son caras, el tren solo lleva bolsas y no tengo carné de conducir. Por eso hice una aplicación gratuita para compartir una furgoneta.', body: `
Me mudo de Berlín a Colonia. Debería ser fácil. No lo es.

Primero, las empresas de mudanzas. Una dice que esta ruta [empieza en unos 900 euros](${TAKT}). Otra dice [de 1.300 a 1.900 euros](${BU}) para un piso de dos habitaciones. Es mucho dinero para mis pocas cosas.

Luego, el FlixTrain. El billete es barato. Pero solo entran [una bolsa pequeña y una maleta pequeña](${FLIX}). Por una pieza más se paga aparte. Y ya está. Un colchón no es una maleta.

¿Guardarlo todo y esperar? Los trasteros pequeños suelen costar [de 15 a 40 euros por metro cuadrado al mes](${STORE}). Con cinco metros cuadrados son de 75 a 200 euros. Cada mes. Y mis cosas siguen sin estar en Colonia.

Podría alquilar una furgoneta. Pero no tengo carné de conducir.

Quedan mis amigos. Y no puedo pedírselo. Pesa demasiado, el trasto y el favor. Alguien conduce 576 kilómetros, sube mis cosas por la escalera y vuelve. No quiero hacerle eso a un amigo.

**Entonces pensé en los demás.** Otra persona de Berlín también se va a Colonia. El mismo camino. El mismo problema. El mismo precio alto. ¿Por qué paga cada uno su propia furgoneta?

Por eso hice [Bundlemove](page:home). Usted apunta lo que tiene. La aplicación busca empresas cercanas y redacta la solicitud. Solo las empresas dicen precios. Y si dos personas van por el mismo camino, comparten furgoneta y factura. Es gratis.

Espero que ayude a quien tiene que mirar el dinero en 2027. Estudiantes. Gente en su primer trabajo. Gente que acaba de perder el suyo. Los anuncios de primeros empleos en Alemania [han bajado más de dos tercios desde 2022](${JOBS}). Muchos culpan a la IA. El portal que los contó dice que [la causa principal es la economía débil](${WHY}). Da igual: hay que pagar el alquiler. Y la mudanza también.

No puedo arreglar el mercado laboral. Pero dos personas pueden compartir una furgoneta. Esa parte es fácil.

Ahora, lo malo. Bundlemove es nuevo. Todavía no lo conoce mucha gente. Puede tardar hasta que dos mudanzas encajen.

Alguien tiene que empezar. Así que empiezo con mis propias cosas. ¿Está en Berlín y se va a Colonia? [Venga conmigo](post:join).
` },
  fr: { slug: 'pourquoi-j-ai-cree-bundlemove', title: 'Pourquoi j’ai créé Bundlemove', desc: 'Les déménageurs sont chers, le train ne prend que des sacs et je n’ai pas le permis. J’ai donc créé une application gratuite pour partager un camion.', body: `
Je déménage de Berlin à Cologne. Ça devrait être facile. Ça ne l’est pas.

D’abord, les déménageurs. Une entreprise dit que ce trajet [commence à environ 900 euros](${TAKT}). Une autre annonce [1 300 à 1 900 euros](${BU}) pour un deux-pièces. C’est beaucoup d’argent pour mes quelques affaires.

Ensuite, le FlixTrain. Le billet n’est pas cher. Mais on n’a droit qu’à [un petit sac et une petite valise](${FLIX}). Un bagage de plus est payant. C’est tout. Un matelas n’est pas une valise.

Alors tout stocker et attendre ? Les petits box coûtent souvent [15 à 40 euros par mètre carré et par mois](${STORE}). Pour cinq mètres carrés, cela fait 75 à 200 euros. Chaque mois. Et mes affaires ne sont toujours pas à Cologne.

Je pourrais louer un camion. Mais je n’ai pas le permis.

Il reste mes amis. Et je ne peux pas leur demander. C’est trop lourd, les affaires et le service. Quelqu’un fait 576 kilomètres, monte mes affaires par l’escalier et repart. Je ne veux pas faire ça à un ami.

**Puis j’ai pensé aux autres.** Quelqu’un d’autre à Berlin part aussi à Cologne. Même route. Même problème. Même prix élevé. Pourquoi chacun paie-t-il son propre camion ?

C’est pour ça que j’ai créé [Bundlemove](page:home). Vous notez ce que vous avez. L’application trouve des déménageurs près de chez vous et rédige la demande. Seuls les déménageurs donnent un prix. Et si deux personnes font le même trajet, elles partagent le camion et la facture. C’est gratuit.

J’espère que cela aide les personnes qui comptent leur argent en 2027. Les étudiants. Ceux qui ont leur premier emploi. Ceux qui viennent de perdre le leur. En Allemagne, les offres de premier emploi [ont baissé de plus de deux tiers depuis 2022](${JOBS}). Beaucoup accusent l’IA. Le site d’emploi qui a compté dit que [la faiblesse de l’économie est la cause principale](${WHY}). Peu importe : il faut payer le loyer. Et le déménagement aussi.

Je ne peux pas réparer le marché du travail. Mais deux personnes peuvent partager un camion. Cette partie-là est facile.

Maintenant, le mauvais côté. Bundlemove est nouveau. Peu de gens le connaissent. Il faudra peut-être du temps avant que deux déménagements aillent ensemble.

Quelqu’un doit commencer. Alors je commence avec mes propres affaires. Vous êtes à Berlin et vous partez à Cologne ? [Venez avec moi](post:join).
` },
  ar: { slug: 'why-i-built-bundlemove', title: 'لماذا صنعت Bundlemove', desc: 'شركات النقل غالية، والقطار لا يأخذ إلا الحقائب، وليست لدي رخصة قيادة. لذلك صنعت تطبيقًا مجانيًا يساعد الناس على مشاركة شاحنة واحدة.', body: `
أنتقل من برلين إلى كولونيا. يُفترض أن يكون هذا سهلًا، لكنه ليس كذلك.

أولًا شركات النقل. تقول شركة إن هذا الطريق [يبدأ من نحو 900 يورو](${TAKT}). وتذكر أخرى [من 1,300 إلى 1,900 يورو](${BU}) لشقة من غرفتين. هذا كثير على أغراضي القليلة.

ثم قطار FlixTrain. التذكرة رخيصة. لكن المسموح [حقيبة صغيرة وحقيبة سفر صغيرة](${FLIX}). والقطعة الإضافية بمقابل. هذا كل شيء. والمرتبة ليست حقيبة.

هل أخزن كل شيء وأنتظر؟ تكلف المخازن الصغيرة غالبًا [من 15 إلى 40 يورو للمتر المربع في الشهر](${STORE}). أي من 75 إلى 200 يورو لخمسة أمتار مربعة. كل شهر. وتبقى أغراضي بعيدة عن كولونيا.

يمكنني استئجار شاحنة صغيرة. لكن ليست لدي رخصة قيادة.

يبقى الأصدقاء. ولا أستطيع أن أطلب منهم ذلك. الحمل ثقيل، والطلب أثقل. يقود أحدهم 576 كيلومترًا ويحمل أغراضي على الدرج ثم يعود. لا أريد ذلك لصديق.

**ثم فكرت في الآخرين.** هناك شخص آخر في برلين ذاهب إلى كولونيا. الطريق نفسه. المشكلة نفسها. السعر المرتفع نفسه. فلماذا يدفع كل واحد ثمن شاحنة كاملة؟

لهذا صنعت [Bundlemove](page:home). تُكتب قائمة الأغراض، فيجد التطبيق شركات نقل قريبة ويكتب الطلب. والأسعار تذكرها الشركات وحدها. وإذا كان شخصان على الطريق نفسه تقاسما الشاحنة والفاتورة. وهو مجاني.

أتمنى أن يساعد من عليه أن يحسب نقوده في 2027. الطلاب. ومن هم في أول وظيفة. ومن فقد وظيفته للتو. فقد [تراجعت إعلانات وظائف المبتدئين في ألمانيا بأكثر من الثلثين منذ 2022](${JOBS}). كثيرون يلومون الذكاء الاصطناعي. لكن موقع الوظائف الذي أحصاها يقول إن [ضعف الاقتصاد هو السبب الرئيسي](${WHY}). وفي الحالتين يجب دفع الإيجار، وتكلفة الانتقال أيضًا.

لا أستطيع إصلاح سوق العمل. لكن يمكن لشخصين أن يتقاسما شاحنة. وهذا هو الجزء السهل.

والآن الجزء السيئ. Bundlemove جديد، ولا يعرفه كثيرون بعد. وقد يمر وقت حتى يتوافق انتقالان.

لا بد أن يبدأ أحد. لذلك أبدأ بأغراضي أنا. من برلين إلى كولونيا أيضًا؟ [لننتقل معًا](post:join).
` } },
{ id: 'licence', day: '2027-01-01', cover: ['bridge-too-low', 0.5],
  en: { slug: 'moving-without-a-drivers-license', title: 'Moving Without a Driver’s License', desc: 'Six ways to get your stuff from Berlin to Cologne without a driver’s license: train, storage, rental van, friends, mover and shared van, with prices.', body: `
I don't have a driver's license. I still have to get my stuff from Berlin to Cologne. That's 576 kilometers by road. And it has to work without a car.

Here are the six ways I know. And what's wrong with each one.

| Way | Price | The problem |
| --- | --- | --- |
| Train | A cheap ticket | Bags only, no furniture |
| Storage | About 75 to 200 euros a month for 5 m² | Your stuff is still in Berlin |
| Rental van | Rent, fuel and the trip back | You need a driver |
| Friends | Pizza | It's a really big favor |
| Your own mover | From about 900 euros | A lot for a few things |
| Shared van | You pay for your part | You need somebody on the same route |

## The train is for bags

Trains are cheap. But the [FlixTrain](${FLIX}) takes one small bag and one small suitcase per ticket. One more piece costs extra. Anything bigger needs the seat next to you, and its three sides together can be 240 centimeters at most.

A normal mattress is 200 by 90 by 15. That's 305. So no.

## Storage only buys time

Small units often cost [15 to 40 euros per square meter a month](${STORE}). Good if you don't have a flat yet. Bad if you just want to move. You pay, and nothing moves.

## A rental van needs a driver

No license, no van. You could ask somebody to drive. But then you're asking for a whole day, and the way back too.

## Movers do it all

This is the easy way. They carry, they drive, you watch. For Berlin to Cologne, one company [starts at about 900 euros](${TAKT}). Ask at least three and send them the same list. Here's [how to ask for quotes](guide:angebote).

## Sharing a van is the one I picked

In Germany it has a name: [Beiladung](guide:beiladung). Your things ride along with somebody else's. A mover drives, so you don't need a license. You pay for the room you use.

The problem is finding the other person. That's the part [Bundlemove](page:home) should fix.

## What I'd do

- **Only bags?** Take the train.
- **A few pieces of furniture?** Share a van, and give more than one possible day.
- **A whole flat?** Ask three movers for a fixed price.

I'm in the second group. [Want to share with me?](post:join)
` },
  de: { slug: 'umzug-ohne-fuehrerschein', title: 'Umzug ohne Führerschein und ohne Auto: 6 Wege', desc: 'Sechs Wege von Berlin nach Köln ohne Führerschein und ohne Auto: Zug, Lager, Mietwagen, Freunde, Umzugsfirma und geteilter Wagen, mit Preisen.', body: `
Ich habe keinen Führerschein. Meine Sachen müssen trotzdem von Berlin nach Köln. Das sind 576 Kilometer auf der Straße. Der Umzug muss also ohne Auto gehen.

Hier sind die sechs Wege, die ich kenne. Und was an jedem nicht gut ist.

| Weg | Preis | Das Problem |
| --- | --- | --- |
| Zug | Ein billiges Ticket | Nur Taschen, keine Möbel |
| Lager | Etwa 75 bis 200 Euro im Monat für 5 m² | Ihre Sachen sind immer noch in Berlin |
| Transporter mieten | Miete, Benzin und die Rückfahrt | Sie brauchen jemanden, der fährt |
| Freunde | Pizza | Ein wirklich großer Gefallen |
| Eigene Umzugsfirma | Ab etwa 900 Euro | Viel Geld für wenige Sachen |
| Geteilter Wagen | Sie zahlen Ihren Teil | Jemand muss denselben Weg haben |

## Der Zug ist für Taschen

Zugfahren ist billig. Aber im [FlixTrain](${FLIX}) sind eine kleine Tasche und ein kleiner Koffer dabei. Ein Gepäckstück mehr kostet extra. Alles Größere braucht den Platz neben Ihnen, und alle drei Seiten zusammen dürfen höchstens 240 Zentimeter haben.

Eine normale Matratze hat 200 mal 90 mal 15. Das sind 305. Also nein.

## Ein Lager kauft nur Zeit

Kleine Räume kosten oft [15 bis 40 Euro je Quadratmeter im Monat](${STORE}). Gut, wenn Sie noch keine Wohnung haben. Schlecht, wenn Sie nur umziehen wollen. Sie zahlen, und nichts bewegt sich.

## Ein Mietwagen braucht jemanden am Steuer

Kein Führerschein, kein Transporter. Sie können jemanden bitten zu fahren. Aber dann bitten Sie um einen ganzen Tag, und um die Rückfahrt.

## Umzugsfirmen machen alles

Das ist der einfache Weg. Sie tragen, sie fahren, Sie schauen zu. Für Berlin nach Köln [beginnt eine Firma bei etwa 900 Euro](${TAKT}). Fragen Sie mindestens drei und schicken Sie allen dieselbe Liste. So [holen Sie Umzugsangebote ein](guide:angebote).

## Ich habe mich für den geteilten Wagen entschieden

Das heißt [Beiladung](guide:beiladung). Ihre Sachen fahren bei jemand anderem mit. Eine Umzugsfirma fährt, also brauchen Sie keinen Führerschein. Sie zahlen für den Platz, den Sie nutzen.

Das Problem ist, den anderen Menschen zu finden. Genau das soll [Bundlemove](page:home) lösen.

## Was ich tun würde

- **Nur Taschen?** Nehmen Sie den Zug.
- **Ein paar Möbel?** Teilen Sie sich einen Wagen und nennen Sie mehr als einen Tag.
- **Eine ganze Wohnung?** Fragen Sie drei Umzugsfirmen nach einem Festpreis.

Ich gehöre zur zweiten Gruppe. [Teilen wir uns einen Wagen?](post:join)
` },
  es: { slug: 'mudanza-sin-carne-de-conducir', title: 'Mudanza sin carné de conducir: seis formas', desc: 'Seis formas de llevar sus cosas de Berlín a Colonia sin carné: tren, trastero, furgoneta de alquiler, amigos, empresa y furgoneta compartida, con precios.', body: `
No tengo carné de conducir. Aun así, mis cosas tienen que ir de Berlín a Colonia. Son 576 kilómetros por carretera. Y tiene que funcionar sin coche.

Estas son las seis formas que conozco. Y lo malo de cada una.

| Forma | Precio | El problema |
| --- | --- | --- |
| Tren | Un billete barato | Solo bolsas, nada de muebles |
| Trastero | Unos 75 a 200 euros al mes por 5 m² | Sus cosas siguen en Berlín |
| Furgoneta de alquiler | Alquiler, gasolina y la vuelta | Hace falta alguien que conduzca |
| Amigos | Una pizza | Es un favor muy grande |
| Empresa propia | Desde unos 900 euros | Mucho para pocas cosas |
| Furgoneta compartida | Paga su parte | Hace falta alguien con la misma ruta |

## El tren es para bolsas

El tren es barato. Pero el [FlixTrain](${FLIX}) incluye una bolsa pequeña y una maleta pequeña por billete. Una pieza más se paga aparte. Lo que sea más grande necesita el asiento de al lado, y sus tres lados juntos pueden medir 240 centímetros como máximo.

Un colchón normal mide 200 por 90 por 15. Son 305. Así que no.

## El trastero solo compra tiempo

Los espacios pequeños suelen costar [de 15 a 40 euros por metro cuadrado al mes](${STORE}). Bien si aún no tiene piso. Mal si solo quiere mudarse. Usted paga y nada se mueve.

## Una furgoneta de alquiler necesita conductor

Sin carné no hay furgoneta. Puede pedir a alguien que conduzca. Pero entonces le pide un día entero, y también la vuelta.

## Las empresas lo hacen todo

Es la forma fácil. Cargan, conducen y usted mira. De Berlín a Colonia, una empresa [empieza en unos 900 euros](${TAKT}). Pregunte al menos a tres y envíeles la misma lista. Así se [pide presupuesto](guide:angebote).

## Yo elegí compartir furgoneta

En Alemania tiene nombre: [Beiladung](guide:beiladung). Sus cosas viajan con las de otra persona. Conduce una empresa, así que no necesita carné. Paga el espacio que usa.

El problema es encontrar a la otra persona. Eso es lo que [Bundlemove](page:home) debe resolver.

## Qué haría yo

- **¿Solo bolsas?** Tome el tren.
- **¿Algunos muebles?** Comparta furgoneta y diga más de un día posible.
- **¿Un piso entero?** Pida un precio cerrado a tres empresas.

Yo estoy en el segundo grupo. [¿Compartimos?](post:join)
` },
  fr: { slug: 'demenager-sans-permis', title: 'Déménager sans permis : six solutions', desc: 'Six façons d’aller de Berlin à Cologne sans permis ni voiture : train, stockage, location, amis, déménageur et camion partagé, avec les prix.', body: `
Je n’ai pas le permis. Mes affaires doivent quand même aller de Berlin à Cologne. C’est à 576 kilomètres par la route. Et il faut que ça marche sans voiture.

Voici les six solutions que je connais. Et le défaut de chacune.

| Solution | Prix | Le problème |
| --- | --- | --- |
| Train | Un billet pas cher | Des sacs seulement, pas de meubles |
| Stockage | Environ 75 à 200 euros par mois pour 5 m² | Vos affaires sont toujours à Berlin |
| Camion de location | Location, essence et retour | Il faut quelqu’un pour conduire |
| Amis | Une pizza | C’est un très gros service |
| Votre déménageur | À partir d’environ 900 euros | Beaucoup pour peu d’affaires |
| Camion partagé | Vous payez votre part | Il faut quelqu’un sur le même trajet |

## Le train, c’est pour les sacs

Le train n’est pas cher. Mais le [FlixTrain](${FLIX}) comprend un petit sac et une petite valise par billet. Un bagage de plus est payant. Tout ce qui est plus grand demande le siège à côté, et ses trois côtés ensemble font au plus 240 centimètres.

Un matelas normal fait 200 sur 90 sur 15. Cela donne 305. Donc non.

## Le stockage fait seulement gagner du temps

Les petits box coûtent souvent [15 à 40 euros par mètre carré et par mois](${STORE}). Bien si vous n’avez pas encore de logement. Pas bien si vous voulez juste déménager. Vous payez, et rien ne bouge.

## Un camion de location demande un conducteur

Pas de permis, pas de camion. Vous pouvez demander à quelqu’un de conduire. Mais vous lui demandez alors une journée entière, et le retour aussi.

## Les déménageurs font tout

C’est la solution facile. Ils portent, ils conduisent, vous regardez. De Berlin à Cologne, une entreprise [commence à environ 900 euros](${TAKT}). Demandez à trois entreprises au moins, avec la même liste. Voici comment [demander un devis](guide:angebote).

## J’ai choisi le camion partagé

En Allemagne, cela s’appelle [Beiladung](guide:beiladung). Vos affaires voyagent avec celles de quelqu’un d’autre. Un déménageur conduit, donc pas besoin de permis. Vous payez la place que vous utilisez.

Le problème, c’est de trouver l’autre personne. C’est ce que [Bundlemove](page:home) doit résoudre.

## Ce que je ferais

- **Seulement des sacs ?** Prenez le train.
- **Quelques meubles ?** Partagez un camion et proposez plus d’un jour.
- **Un logement entier ?** Demandez un prix fixe à trois déménageurs.

Je suis dans le deuxième groupe. [On partage ?](post:join)
` },
  ar: { slug: 'moving-without-a-drivers-license', title: 'الانتقال دون رخصة قيادة: ست طرق', desc: 'ست طرق لنقل الأغراض من برلين إلى كولونيا دون رخصة قيادة: القطار والتخزين والشاحنة المستأجرة والأصدقاء وشركة النقل والشاحنة المشتركة مع الأسعار.', body: `
ليست لدي رخصة قيادة. ومع ذلك يجب أن تصل أغراضي من برلين إلى كولونيا. المسافة 576 كيلومترًا بالطريق. ويجب أن ينجح الأمر دون سيارة.

هذه هي الطرق الست التي أعرفها، وعيب كل منها.

| الطريقة | السعر | المشكلة |
| --- | --- | --- |
| القطار | تذكرة رخيصة | حقائب فقط دون أثاث |
| التخزين | نحو 75 إلى 200 يورو في الشهر لمساحة 5 م² | تبقى الأغراض في برلين |
| شاحنة مستأجرة | الإيجار والوقود وطريق العودة | لا بد من سائق |
| الأصدقاء | بيتزا | طلب كبير جدًا |
| شركة نقل خاصة | من نحو 900 يورو | كثير على أغراض قليلة |
| شاحنة مشتركة | كل شخص يدفع حصته | لا بد من شخص على الطريق نفسه |

## القطار للحقائب

القطار رخيص. لكن [FlixTrain](${FLIX}) يشمل حقيبة صغيرة وحقيبة سفر صغيرة لكل تذكرة. والقطعة الإضافية بمقابل. وما هو أكبر يحتاج إلى المقعد المجاور، ومجموع أضلاعه الثلاثة 240 سنتيمترًا كحد أقصى.

والمرتبة العادية 200 في 90 في 15. المجموع 305. إذن لا.

## التخزين يكسب الوقت فقط

تكلف المساحات الصغيرة غالبًا [من 15 إلى 40 يورو للمتر المربع في الشهر](${STORE}). هذا جيد لمن ليست لديه شقة بعد، وغير مفيد لمن يريد الانتقال فقط. ندفع ولا يتحرك شيء.

## الشاحنة المستأجرة تحتاج إلى سائق

لا رخصة، لا شاحنة. يمكن أن نطلب من أحد أن يقود. لكننا نطلب منه عندها يومًا كاملًا، وطريق العودة أيضًا.

## شركات النقل تفعل كل شيء

هذه هي الطريقة السهلة. يحملون ويقودون ونحن نشاهد. ومن برلين إلى كولونيا [تبدأ إحدى الشركات من نحو 900 يورو](${TAKT}). والأفضل سؤال ثلاث شركات على الأقل بالقائمة نفسها. وهذه [طريقة طلب عروض الأسعار](guide:angebote).

## اخترت مشاركة الشاحنة

اسمها في ألمانيا [Beiladung](guide:beiladung). تسافر الأغراض مع أغراض شخص آخر. وتقود شركة نقل، فلا حاجة إلى رخصة. ويدفع كل شخص ثمن المكان الذي يشغله.

المشكلة هي العثور على الشخص الآخر. وهذا ما ينبغي أن يحله [Bundlemove](page:home).

## ما الذي كنت سأفعله

- **حقائب فقط؟** القطار.
- **بضع قطع أثاث؟** شاحنة مشتركة مع ذكر أكثر من يوم ممكن.
- **شقة كاملة؟** سؤال ثلاث شركات عن سعر ثابت.

أنا من المجموعة الثانية. [هل نتقاسم شاحنة؟](post:join)
` } },
];
