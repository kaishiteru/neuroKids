import type { Gen } from './generators';
import type { Rng } from './rng';
import type { Draft, HistorySkillId, Level, WorldHistorySkillId } from './types';
import { item, type HistoryItem } from './bankItem';
import { ADVANCED } from './advanced';
import { SCIENCE } from './science';
import { US_HISTORY } from './usHistory';

export { item, type HistoryItem } from './bankItem';

/**
 * World history questions written for this app. They stick to widely taught,
 * well-established facts; each has one clear answer, a clue and a short explanation.
 */
export const HISTORY: Record<WorldHistorySkillId, HistoryItem[]> = {
  'h-first-civ': [
    item(1, 'Which river did ancient Egypt grow up around?', 'The Nile', ['The Amazon', 'The Danube', 'The Ganges'], 'It is the longest river in Africa.', 'Egypt’s farms and cities lined the Nile. Its yearly floods left rich soil for crops.'),
    item(1, 'What were the rulers of ancient Egypt called?', 'Pharaohs', ['Emperors', 'Sultans', 'Tsars'], 'Tutankhamun was one of them.', 'Pharaohs were treated as both kings and living gods.'),
    item(1, 'What were the pyramids at Giza built as?', 'Tombs for pharaohs', ['Grain stores', 'Royal palaces', 'Schools for scribes'], 'They were meant to protect someone after death.', 'The great pyramids were tombs, built for pharaohs such as Khufu.'),
    item(1, 'What is Egyptian picture writing called?', 'Hieroglyphs', ['Cuneiform', 'Runes', 'Calligraphy'], 'The word begins with “hiero”.', 'Hieroglyphs used pictures and symbols to stand for sounds and ideas.'),
    item(1, 'What change let early people settle in one place?', 'Farming', ['Sailing', 'Iron tools', 'Writing'], 'It meant food no longer had to be hunted or gathered.', 'Growing crops and keeping animals let people stay put and build villages.'),
    item(2, 'Mesopotamia means “land between two rivers”. Which two?', 'Tigris and Euphrates', ['Nile and Congo', 'Indus and Ganges', 'Rhine and Danube'], 'They flow through modern Iraq.', 'Mesopotamia lay between the Tigris and the Euphrates, in what is now Iraq.'),
    item(2, 'What was the wedge-shaped writing of Mesopotamia called?', 'Cuneiform', ['Hieroglyphs', 'Sanskrit', 'Latin'], 'It was pressed into wet clay with a reed.', 'Cuneiform is one of the earliest known writing systems.'),
    item(2, 'Which of these was invented in ancient Mesopotamia?', 'The wheel', ['Gunpowder', 'The compass', 'Paper'], 'Carts and potters both use it.', 'The earliest known wheels come from Mesopotamia. The other three were invented in China.'),
    item(2, 'Which stone helped scholars finally read hieroglyphs?', 'The Rosetta Stone', ['The Code of Hammurabi', 'Stonehenge', 'The Sphinx'], 'It carries the same message in three scripts.', 'The Rosetta Stone repeats one text in hieroglyphs, another Egyptian script and Greek, which unlocked the code.'),
    item(2, 'King Hammurabi of Babylon is famous for an early written set of what?', 'Laws', ['Maps', 'Recipes', 'Poems'], '“An eye for an eye” comes from it.', 'Hammurabi’s Code set out laws and punishments, carved in stone for all to see.'),
    item(3, 'The Indus Valley civilisation grew up in which modern region?', 'Pakistan and north-west India', ['Egypt and Sudan', 'Greece and Turkey', 'China and Mongolia'], 'Its cities included Mohenjo-daro and Harappa.', 'The Indus cities, with their straight streets and drains, lay in today’s Pakistan and north-west India.'),
    item(3, 'What was the Great Wall of China mainly built for?', 'Defence against northern invaders', ['Stopping river floods', 'Marking trade routes', 'Keeping farm animals in'], 'Think about who lived on the grasslands beyond it.', 'Chinese rulers built and rebuilt walls to guard against raids from the north.'),
    item(3, 'Roughly how long ago were the great pyramids of Giza built?', 'About 4,500 years ago', ['About 500 years ago', 'About 1,500 years ago', 'About 10,000 years ago'], 'They were already ancient when Rome was founded.', 'The Giza pyramids date from around 2500 BCE, about 4,500 years ago.'),
    item(3, 'Mixing copper and tin makes which metal, which named a whole age?', 'Bronze', ['Iron', 'Steel', 'Gold'], 'Third-place medals are made of it.', 'Bronze is harder than copper. Its use for tools and weapons marks the Bronze Age.'),
    item(3, 'Egyptians preserved bodies for the afterlife. What is this process called?', 'Mummification', ['Cremation', 'Fossilisation', 'Excavation'], 'The body was dried and wrapped in linen.', 'In mummification the body was dried with salts and wrapped in linen bandages.'),
  ],
  'h-greece-rome': [
    item(1, 'Which city is called the birthplace of democracy?', 'Athens', ['Sparta', 'Rome', 'Troy'], 'It is the capital of Greece today.', 'In Athens, citizens voted directly on laws around 2,500 years ago.'),
    item(1, 'In which country did the ancient Olympic Games begin?', 'Greece', ['Italy', 'Egypt', 'Persia'], 'The games were held at a place called Olympia.', 'The Olympics began at Olympia in Greece, in honour of Zeus.'),
    item(1, 'Who was king of the Greek gods?', 'Zeus', ['Poseidon', 'Hades', 'Apollo'], 'He throws thunderbolts.', 'Zeus ruled the gods from Mount Olympus.'),
    item(1, 'What language did the ancient Romans speak?', 'Latin', ['Greek', 'Italian', 'Arabic'], 'Many scientific names still use it.', 'Latin later grew into Italian, French, Spanish and other languages.'),
    item(1, 'What did Romans go to the Colosseum to watch?', 'Gladiator fights', ['Chariot races', 'Olympic Games', 'Senate debates'], 'The fighters were often enslaved people trained for combat.', 'The Colosseum held gladiator fights. Chariot races were run at the Circus Maximus.'),
    item(2, 'Which Greek city-state was famous for its soldiers?', 'Sparta', ['Athens', 'Corinth', 'Delphi'], 'Boys there began military training at age seven.', 'Sparta organised its whole society around training soldiers.'),
    item(2, 'Which young king built an empire from Greece to India?', 'Alexander the Great', ['Julius Caesar', 'Pericles', 'Hannibal'], 'He came from Macedon and was taught by Aristotle.', 'Alexander of Macedon conquered the Persian Empire and reached India before he was 33.'),
    item(2, 'What did Roman aqueducts carry?', 'Water', ['Soldiers', 'Grain', 'Messages'], 'It ended up in baths and fountains.', 'Aqueducts brought fresh water into cities, sometimes from many miles away.'),
    item(2, 'Which Roman leader was killed on the Ides of March in 44 BCE?', 'Julius Caesar', ['Augustus', 'Nero', 'Constantine'], 'A group of senators stabbed him.', 'Senators killed Julius Caesar because they feared he wanted to rule as a king.'),
    item(2, 'Which volcano buried the Roman town of Pompeii in 79 CE?', 'Vesuvius', ['Etna', 'Krakatoa', 'Olympus'], 'It stands beside the Bay of Naples.', 'Ash from Mount Vesuvius buried Pompeii and preserved it for centuries.'),
    item(3, 'Who was the first Roman emperor?', 'Augustus', ['Julius Caesar', 'Nero', 'Romulus'], 'He was Julius Caesar’s adopted heir, first known as Octavian.', 'Octavian took the name Augustus in 27 BCE and became Rome’s first emperor.'),
    item(3, 'Which Greek thinker was the teacher of Plato?', 'Socrates', ['Aristotle', 'Homer', 'Pythagoras'], 'He taught by asking question after question.', 'Socrates taught Plato, and Plato went on to teach Aristotle.'),
    item(3, 'Rome fought the Punic Wars against which rival city?', 'Carthage', ['Athens', 'Alexandria', 'Babylon'], 'Its general Hannibal marched elephants over the Alps.', 'Rome and Carthage, in North Africa, fought three wars for control of the Mediterranean.'),
    item(3, 'In which year did the Western Roman Empire fall?', '476 CE', ['44 BCE', '1066 CE', '1453 CE'], 'It was in the fifth century.', 'The last western emperor was removed in 476 CE. The eastern half lasted until 1453.'),
    item(3, 'Before the emperors, Rome was a republic guided by which council?', 'The Senate', ['The Parliament', 'The Congress', 'The Duma'], 'Its members wore togas with a purple stripe.', 'The Senate was a council of leading citizens that guided the Roman Republic.'),
  ],
  'h-medieval': [
    item(1, 'What do we call a medieval soldier in armour who fought on horseback?', 'A knight', ['A monk', 'A serf', 'A merchant'], 'He might take part in jousts.', 'Knights were mounted warriors who served a lord in return for land.'),
    item(1, 'What were castles mainly built for?', 'Defence', ['Storing grain', 'Holding markets', 'Teaching children'], 'Think of thick walls, moats and drawbridges.', 'Castles protected a lord, his soldiers and the land around them.'),
    item(1, 'Which seafaring raiders came from Scandinavia?', 'Vikings', ['Mongols', 'Aztecs', 'Romans'], 'They sailed in longships.', 'Vikings from Norway, Sweden and Denmark raided, traded and settled across Europe.'),
    item(1, 'What was the Black Death?', 'A deadly plague', ['A long war', 'A great fire', 'A pirate fleet'], 'It spread from person to person and by fleas.', 'The Black Death was a plague that swept across Asia and Europe in the 1300s.'),
    item(1, 'Who lived and worked in a monastery?', 'Monks', ['Knights', 'Merchants', 'Kings'], 'They spent their days in prayer and copying books.', 'Monks lived in monasteries, where they prayed, farmed and copied books by hand.'),
    item(2, 'Who won the Battle of Hastings in 1066 and became king of England?', 'William the Conqueror', ['Harold Godwinson', 'Richard the Lionheart', 'King Arthur'], 'He was Duke of Normandy.', 'William of Normandy defeated King Harold at Hastings and took the English crown.'),
    item(2, 'Magna Carta, sealed in 1215, said that even the king must do what?', 'Obey the law', ['Lead every battle', 'Pay no taxes', 'Live in London'], 'It limited the king’s power.', 'Magna Carta set down the idea that nobody, not even the king, is above the law.'),
    item(2, 'What was the Silk Road?', 'A network of trade routes across Asia', ['A river in China', 'A royal palace', 'A type of sailing ship'], 'Merchants and camel caravans used it.', 'The Silk Road linked China with the Middle East and Europe, carrying goods and ideas.'),
    item(2, 'Which warrior class served the lords of medieval Japan?', 'Samurai', ['Vikings', 'Janissaries', 'Legionaries'], 'They followed a code of honour and carried two swords.', 'Samurai were Japan’s warrior class, loyal to their lords.'),
    item(2, 'Who united the Mongol tribes and founded the Mongol Empire?', 'Genghis Khan', ['Kublai Khan', 'Attila the Hun', 'Tamerlane'], 'His grandson Kublai later ruled China.', 'Genghis Khan united the Mongols in 1206 and began the largest land empire in history.'),
    item(3, 'Mansa Musa, famed for his wealth in gold, ruled which West African empire?', 'Mali', ['Egypt', 'Ethiopia', 'Zululand'], 'Its famous city of learning was Timbuktu.', 'Mansa Musa ruled Mali in the 1300s, when it controlled rich gold and salt trades.'),
    item(3, 'In the feudal system, what did peasants give their lord in return for protection?', 'Work and a share of their crops', ['Their votes', 'Ships and sailors', 'Written laws'], 'They farmed land that was not their own.', 'Peasants worked the lord’s land and handed over part of what they grew.'),
    item(3, 'When the Black Death reached Europe in the 1340s, roughly what share of people died?', 'Between a third and a half', ['About one in a hundred', 'About one in twenty', 'Nearly everyone'], 'Whole villages were left empty, but most places survived.', 'Historians estimate that a third to a half of Europe’s people died within a few years.'),
    item(3, 'Which city, once called Constantinople, was captured by the Ottomans in 1453?', 'Istanbul', ['Athens', 'Cairo', 'Jerusalem'], 'It sits where Europe meets Asia.', 'The Ottomans took Constantinople in 1453. It became their capital and is now Istanbul.'),
    item(3, 'What were the Crusades?', 'Wars fought over the Holy Land', ['Voyages to the Americas', 'Yearly trade fairs', 'Outbreaks of plague'], 'They centred on the city of Jerusalem.', 'The Crusades were a series of wars between Christian and Muslim armies for control of the Holy Land.'),
  ],
  'h-explore': [
    item(1, 'In which year did Columbus first sail across the Atlantic?', '1492', ['1066', '1776', '1914'], 'It was near the end of the fifteenth century.', 'Columbus reached the Caribbean in 1492, sailing for Spain.'),
    item(1, 'Who painted the Mona Lisa?', 'Leonardo da Vinci', ['Michelangelo', 'Raphael', 'Pablo Picasso'], 'He also filled notebooks with designs for flying machines.', 'Leonardo painted the Mona Lisa in the early 1500s.'),
    item(1, 'Gutenberg’s printing press made what much cheaper to produce?', 'Books', ['Swords', 'Ships', 'Glass'], 'Before it, each one was copied by hand.', 'Printing with movable type meant books could be made quickly and in large numbers.'),
    item(1, 'What tool tells sailors which way is north?', 'A compass', ['A telescope', 'An anchor', 'A sundial'], 'It has a magnetic needle.', 'A compass needle lines up with the Earth’s magnetic field, pointing north.'),
    item(1, '“Renaissance” is a French word meaning what?', 'Rebirth', ['Discovery', 'Kingdom', 'Painting'], 'It describes old ideas coming to life again.', 'The Renaissance was a “rebirth” of interest in the art and learning of Greece and Rome.'),
    item(2, 'Whose expedition was the first to sail all the way around the world?', 'Ferdinand Magellan’s', ['Christopher Columbus’s', 'Marco Polo’s', 'James Cook’s'], 'Its leader died in the Philippines before the ships got home.', 'Magellan’s expedition set out in 1519. One ship completed the voyage in 1522.'),
    item(2, 'Who painted the ceiling of the Sistine Chapel?', 'Michelangelo', ['Leonardo da Vinci', 'Donatello', 'Rembrandt'], 'He also carved the statue of David.', 'Michelangelo painted the ceiling between 1508 and 1512.'),
    item(2, 'Which Italian city is known as the birthplace of the Renaissance?', 'Florence', ['Venice', 'Naples', 'Turin'], 'The Medici family ruled it.', 'Wealthy families in Florence, such as the Medici, paid artists and thinkers to work there.'),
    item(2, 'Vasco da Gama sailed around Africa to reach which country by sea?', 'India', ['China', 'Japan', 'Brazil'], 'Europeans wanted its pepper and spices.', 'Da Gama reached India in 1498, opening a sea route from Europe to Asia.'),
    item(2, 'Which empire in Mexico did Hernán Cortés conquer?', 'The Aztec Empire', ['The Inca Empire', 'The Mali Empire', 'The Ottoman Empire'], 'Its capital, Tenochtitlan, stood on a lake.', 'Cortés and his allies captured the Aztec capital Tenochtitlan in 1521.'),
    item(3, 'Copernicus argued that the planets travel around what?', 'The Sun', ['The Earth', 'The Moon', 'Jupiter'], 'It overturned the idea that we are at the centre.', 'Copernicus placed the Sun, not the Earth, at the centre of the planets’ orbits.'),
    item(3, 'Which scientist used a telescope to support Copernicus and was put on trial for it?', 'Galileo Galilei', ['Isaac Newton', 'Johannes Gutenberg', 'Marco Polo'], 'He discovered four moons of Jupiter.', 'Galileo’s observations backed the Sun-centred view, and the Church tried him in 1633.'),
    item(3, 'Martin Luther’s protests in 1517 started which movement?', 'The Reformation', ['The Renaissance', 'The Crusades', 'The Enlightenment'], 'It split the Christian church in western Europe.', 'Luther’s challenge to the Church began the Protestant Reformation.'),
    item(3, 'Which empire, high in the Andes, was conquered by Francisco Pizarro?', 'The Inca Empire', ['The Aztec Empire', 'The Mongol Empire', 'The Songhai Empire'], 'Machu Picchu was one of its cities.', 'Pizarro captured the Inca ruler Atahualpa in 1532 and took over the empire.'),
    item(3, 'Which of these crops came to Europe from the Americas?', 'Potatoes', ['Wheat', 'Rice', 'Grapes'], 'It grows underground and came from the Andes.', 'Potatoes, maize and tomatoes all reached Europe from the Americas after 1492.'),
  ],
  'h-revolutions': [
    item(1, 'In which year did the American colonies declare independence?', '1776', ['1492', '1815', '1914'], 'The date is celebrated every Fourth of July.', 'The Declaration of Independence was adopted on 4 July 1776.'),
    item(1, 'Who was the first President of the United States?', 'George Washington', ['Abraham Lincoln', 'Thomas Jefferson', 'Benjamin Franklin'], 'He led the army in the War of Independence.', 'Washington commanded the Continental Army and became president in 1789.'),
    item(1, 'Which country did the American colonies break away from?', 'Great Britain', ['France', 'Spain', 'The Netherlands'], 'Its king at the time was George III.', 'The thirteen colonies had been ruled by Great Britain.'),
    item(1, 'What powered the first factories and trains of the Industrial Revolution?', 'Steam', ['Electricity', 'Petrol', 'Wind'], 'It comes from boiling water.', 'Burning coal boiled water, and the steam drove engines.'),
    item(1, 'In which country did the Industrial Revolution begin?', 'Britain', ['Japan', 'Russia', 'Brazil'], 'It had plenty of coal and iron, and cities like Manchester.', 'The Industrial Revolution began in Britain in the late 1700s.'),
    item(2, 'The French Revolution began in 1789 with the storming of which prison?', 'The Bastille', ['The Tower of London', 'Alcatraz', 'Versailles'], 'France still celebrates the day on 14 July.', 'A Paris crowd stormed the Bastille on 14 July 1789.'),
    item(2, 'Who improved the steam engine so that it could power factories?', 'James Watt', ['Thomas Edison', 'Isaac Newton', 'Henry Ford'], 'A unit of power is named after him.', 'Watt’s improved engine of the 1770s was far more efficient than earlier ones.'),
    item(2, 'Which French general crowned himself emperor in 1804?', 'Napoleon Bonaparte', ['Louis XVI', 'Maximilien Robespierre', 'Charles de Gaulle'], 'He was born on the island of Corsica.', 'Napoleon rose through the army during the Revolution and made himself emperor.'),
    item(2, 'What was the motto of the French Revolution?', 'Liberty, equality, fraternity', ['Life, liberty, happiness', 'Peace, land, bread', 'I came, I saw, I conquered'], 'It is still France’s national motto.', '“Liberté, égalité, fraternité” summed up the revolution’s ideals.'),
    item(2, 'Who wrote most of the US Declaration of Independence?', 'Thomas Jefferson', ['George Washington', 'Benjamin Franklin', 'John Adams'], 'He later became the third president.', 'Jefferson drafted the Declaration, and Congress edited and approved it.'),
    item(3, 'At which battle in 1815 was Napoleon finally defeated?', 'Waterloo', ['Trafalgar', 'Hastings', 'Gettysburg'], 'It was fought in what is now Belgium.', 'British and Prussian armies beat Napoleon at Waterloo, ending his rule.'),
    item(3, 'Toussaint Louverture led a revolution of enslaved people in which colony?', 'Haiti (Saint-Domingue)', ['Jamaica', 'Cuba', 'Brazil'], 'It was a French sugar colony in the Caribbean.', 'The Haitian Revolution ended slavery there and led to independence in 1804.'),
    item(3, 'Which US president issued the Emancipation Proclamation in 1863?', 'Abraham Lincoln', ['George Washington', 'Ulysses S. Grant', 'Theodore Roosevelt'], 'He led the Union during the Civil War.', 'Lincoln’s proclamation declared enslaved people in the rebelling states to be free.'),
    item(3, 'Simón Bolívar helped free much of which continent from Spanish rule?', 'South America', ['Africa', 'Asia', 'Australia'], 'One country there is named after him.', 'Bolívar led independence wars in Venezuela, Colombia, Ecuador, Peru and Bolivia.'),
    item(3, 'During the Industrial Revolution, where did many country people move to find work?', 'Factory towns and cities', ['Mountain villages', 'Overseas islands', 'Monasteries'], 'That was where the mills and machines were.', 'Factories needed workers, so towns such as Manchester grew very quickly.'),
  ],
  'h-modern': [
    item(1, 'In which year did the First World War begin?', '1914', ['1812', '1939', '1945'], 'It was early in the twentieth century.', 'The First World War lasted from 1914 to 1918.'),
    item(1, 'In which year did the Second World War end?', '1945', ['1918', '1939', '1969'], 'It began in 1939 and lasted six years.', 'The Second World War ended in 1945, first in Europe and then in Asia.'),
    item(1, 'Where did astronauts land for the first time in 1969?', 'On the Moon', ['On Mars', 'On Venus', 'On a space station'], 'You can see it from Earth most nights.', 'The Apollo 11 mission landed on the Moon in July 1969.'),
    item(1, 'Who was the first person to walk on the Moon?', 'Neil Armstrong', ['Buzz Aldrin', 'Yuri Gagarin', 'John Glenn'], 'He spoke of “one small step”.', 'Neil Armstrong stepped onto the Moon on 20 July 1969, followed by Buzz Aldrin.'),
    item(1, 'Which organisation was set up in 1945 to help keep world peace?', 'The United Nations', ['NATO', 'The European Union', 'The Red Cross'], 'Almost every country is a member.', 'The United Nations was founded after the Second World War to prevent another one.'),
    item(2, 'Who led India’s non-violent campaign for independence from Britain?', 'Mahatma Gandhi', ['Nelson Mandela', 'Martin Luther King Jr.', 'Winston Churchill'], 'He led a famous march to the sea to make salt.', 'Gandhi used peaceful protest, and India became independent in 1947.'),
    item(2, 'Which wall, dividing a German city, came down in 1989?', 'The Berlin Wall', ['Hadrian’s Wall', 'The Great Wall', 'The Western Wall'], 'It split Germany’s capital into east and west.', 'The Berlin Wall divided the city from 1961 until crowds opened it in 1989.'),
    item(2, 'The Cold War was a long rivalry between the USA and which country?', 'The Soviet Union', ['Germany', 'Japan', 'Brazil'], 'Its capital was Moscow.', 'The USA and the Soviet Union competed for power from the late 1940s to 1991.'),
    item(2, 'Who gave the “I Have a Dream” speech in 1963?', 'Martin Luther King Jr.', ['Malcolm X', 'Rosa Parks', 'John F. Kennedy'], 'He was a minister and a leader of the civil rights movement.', 'King gave the speech at the March on Washington, calling for equal rights.'),
    item(2, 'Who became South Africa’s first Black president in 1994?', 'Nelson Mandela', ['Desmond Tutu', 'Kofi Annan', 'Haile Selassie'], 'He had spent 27 years in prison.', 'Mandela was elected after the end of apartheid, the system of racial separation.'),
    item(3, 'What event in 1914 set off the First World War?', 'The assassination of Archduke Franz Ferdinand', ['The sinking of the Titanic', 'The invasion of Poland', 'The Russian Revolution'], 'It happened in the city of Sarajevo.', 'The archduke’s killing in Sarajevo pulled Europe’s alliances into war.'),
    item(3, 'Which event brought the USA into the Second World War in 1941?', 'The attack on Pearl Harbor', ['The D-Day landings', 'The Battle of Britain', 'The fall of France'], 'It was a surprise attack on a naval base in Hawaii.', 'Japan attacked Pearl Harbor on 7 December 1941, and the USA declared war.'),
    item(3, 'Who was the first human in space, in 1961?', 'Yuri Gagarin', ['Neil Armstrong', 'Alan Shepard', 'Valentina Tereshkova'], 'He was a Soviet cosmonaut.', 'Gagarin orbited the Earth once on 12 April 1961.'),
    item(3, 'In 1947, British India was divided into which two countries?', 'India and Pakistan', ['India and China', 'Pakistan and Iran', 'India and Nepal'], 'Bangladesh later separated from one of them.', 'Partition created India and Pakistan at independence in 1947.'),
    item(3, 'Rosa Parks became famous in 1955 for refusing to do what?', 'Give up her bus seat', ['Pay a tax', 'Leave her school', 'Join the army'], 'It led to a boycott in Montgomery, Alabama.', 'Her arrest sparked the Montgomery bus boycott, a turning point for civil rights.'),
  ],
};

const BASE: Record<HistorySkillId, HistoryItem[]> = { ...HISTORY, ...US_HISTORY, ...SCIENCE };

/** Every bank topic: fifteen questions for grades 5 to 8 plus five high-school ones. */
export const BANK = Object.fromEntries(
  (Object.keys(BASE) as HistorySkillId[]).map((id) => [id, [...BASE[id], ...ADVANCED[id]]]),
) as Record<HistorySkillId, HistoryItem[]>;

export const isBankSkill = (skill: string): skill is HistorySkillId => skill in BANK;

/**
 * Deal a question the learner has not had yet in this pass through the topic.
 * Questions closest to the target level come first, and only once every
 * question has been dealt does the topic start again.
 */
export function drawHistory(skill: HistorySkillId, level: Level, dealt: string[], recent: string[], r: Rng): Draft {
  const all = BANK[skill];
  const unseen = all.filter((q) => !dealt.includes(q.q));
  let pool: HistoryItem[] = [];
  if (unseen.length) {
    const gap = (q: HistoryItem) => Math.abs(q.level - level);
    const nearest = Math.min(...unseen.map(gap));
    pool = unseen.filter((q) => gap(q) === nearest);
  }
  if (!pool.length) pool = all.filter((q) => !recent.includes(q.q));
  if (!pool.length) pool = all;
  const q = r.pick(pool);
  return { expr: q.q, answer: q.answer, distractors: [...q.wrong], hint: q.hint, steps: [q.why] };
}

export const HISTORY_GENERATORS = Object.fromEntries(
  (Object.keys(BANK) as HistorySkillId[]).map((id) => [id, ((r, level) => drawHistory(id, level, [], [], r)) as Gen]),
) as Record<HistorySkillId, Gen>;
