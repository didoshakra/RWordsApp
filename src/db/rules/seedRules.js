// db/rules/seedRules.js/!Працює

import {insertRule} from './rulesActions';

const rules = [
  {
    title: 'Речення: будова',
    text: `Тип речення | Формула | Приклад | Переклад
Розповідне | Хто? + Що робить? + Що? + Де? + Коли? | I drink coffee at home every morning. | Я п'ю каву вдома щоранку.
Заперечне | Хто? + do/does not + Що робить? | I do not drink coffee. | Я не п'ю каву.
Питальне | Do/Does + Хто? + Що робить? | Do you drink coffee? | Ти п'єш каву?`,
  },
  {
    title: 'Дієслово: форми (початкова, минула, третя, -ing)',
    text: `Дієслово | Форма | Речення | Переклад
be | Теперішня | I am tired. | Я втомлений.
be | Минула | I was tired. | Я був втомлений.
be | Третя | I have been tired. | Я був втомлений (досі відчувається).
be | -ing | I am being careful. | Я зараз обережний.
have | Теперішня | I have a car. | Я маю машину.
have | Минула | I had a car. | Я мав машину.
have | Третя | I have had this car for years. | Я маю цю машину вже роками.
have | -ing | I am having breakfast. | Я зараз снідаю.
do | Теперішня | I do my homework. | Я роблю домашнє завдання.
do | Минула | I did my homework. | Я зробив домашнє завдання.
do | Третя | I have done my homework. | Я вже зробив домашнє завдання.
do | -ing | I am doing my homework. | Я зараз роблю домашнє завдання.
say | Теперішня | I say it every day. | Я кажу це щодня.
say | Минула | I said it yesterday. | Я сказав це вчора.
say | Третя | I have said it already. | Я вже це сказав.
say | -ing | I am saying it now. | Я кажу це зараз.
go | Теперішня | I go to school. | Я йду до школи.
go | Минула | I went to school. | Я йшов до школи.
go | Третя | I have gone to school. | Я вже пішов до школи.
go | -ing | I am going to school. | Я йду до школи (зараз).
get | Теперішня | I get up early. | Я встаю рано.
get | Минула | I got up early. | Я встав рано.
get | Третя | I have gotten up early. | Я вже встав рано.
get | -ing | I am getting up now. | Я зараз встаю.
make | Теперішня | I make dinner. | Я готую вечерю.
make | Минула | I made dinner. | Я приготував вечерю.
make | Третя | I have made dinner. | Я вже приготував вечерю.
make | -ing | I am making dinner. | Я зараз готую вечерю.
know | Теперішня | I know the answer. | Я знаю відповідь.
know | Минула | I knew the answer. | Я знав відповідь.
know | Третя | I have known him for years. | Я знаю його вже роками.
know | -ing | — | (не вживається в -ing)
think | Теперішня | I think about it. | Я думаю про це.
think | Минула | I thought about it. | Я думав про це.
think | Третя | I have thought about it. | Я вже подумав про це.
think | -ing | I am thinking about it. | Я зараз думаю про це.
take | Теперішня | I take the bus. | Я їду автобусом.
take | Минула | I took the bus. | Я їхав автобусом.
take | Третя | I have taken the bus. | Я вже їхав автобусом.
take | -ing | I am taking the bus. | Я зараз їду автобусом.
see | Теперішня | I see a bird. | Я бачу птаха.
see | Минула | I saw a bird. | Я бачив птаха.
see | Третя | I have seen this movie. | Я вже бачив цей фільм.
see | -ing | I am seeing a doctor. | Я зараз спостерігаюсь у лікаря.
come | Теперішня | I come home late. | Я приходжу додому пізно.
come | Минула | I came home late. | Я прийшов додому пізно.
come | Третя | I have come home late. | Я вже прийшов додому пізно.
come | -ing | I am coming home. | Я зараз йду додому.
want | Теперішня | I want some tea. | Я хочу трохи чаю.
want | Минула | I wanted some tea. | Я хотів трохи чаю.
want | Третя | I have wanted this for years. | Я хочу цього вже роками.
want | -ing | — | (зазвичай не вживається в -ing)
look | Теперішня | I look tired. | Я виглядаю втомленим.
look | Минула | I looked tired. | Я виглядав втомленим.
look | Третя | I have looked at it. | Я вже подивився на це.
look | -ing | I am looking for my keys. | Я зараз шукаю ключі.
give | Теперішня | I give him advice. | Я даю йому пораду.
give | Минула | I gave him advice. | Я дав йому пораду.
give | Третя | I have given him advice. | Я вже дав йому пораду.
give | -ing | I am giving a speech. | Я зараз виступаю з промовою.`,
  },
  {
    title: 'Дієслово: питання і заперечення з do/does/did',
    text: `Ситуація | Приклад | Переклад
Питання Present Simple (I/you/we/they) | Do you like coffee? | Ти любиш каву?
Питання Present Simple (he/she/it) | Does she like coffee? | Вона любить каву?
Заперечення Present Simple (I/you/we/they) | I don't like coffee. | Я не люблю каву.
Заперечення Present Simple (he/she/it) | She doesn't like coffee. | Вона не любить каву.
Коротка відповідь так (Present) | Yes, I do. | Так.
Коротка відповідь ні (Present) | No, I don't. | Ні.
Питання Past Simple | Did you call him? | Ти йому дзвонив?
Заперечення Past Simple | I didn't call him. | Я йому не дзвонив.
Коротка відповідь так (Past) | Yes, I did. | Так.
Коротка відповідь ні (Past) | No, I didn't. | Ні.
Питання зі словом (what/where/when) | What do you want? | Що ти хочеш?
Питання зі словом (he/she/it) | Where does he live? | Де він живе?
Заперечне питання | Don't you like coffee? | Хіба ти не любиш каву?
Наказовий спосіб заперечення | Don't touch that! | Не чіпай це!
do як смисловий, а не допоміжний | I did the dishes. | Я помив посуд.`,
  },
  {
    title: 'Дієслово: часи',
    text: `Час | Коли використовується | Формула | Приклад | Переклад
Present Simple | регулярно, факт | Підмет + початкова форма | I drink coffee every morning. | Я п'ю каву щоранку.
Present Continuous | зараз | Підмет + am/is/are + -ing | I am drinking coffee now. | Я п'ю каву зараз.
Past Simple | минуле | Підмет + минула форма | I drank coffee yesterday. | Я пив каву вчора.
Past Continuous | дія тривала | Підмет + was/were + -ing | I was drinking coffee at 8am. | Я пив каву о 8 ранку.
Present Perfect | результат | Підмет + have/has + третя форма | I have drunk my coffee. | Я вже випив каву.
Present Perfect Continuous | триває до тепер | Підмет + have/has been + -ing | I have been drinking coffee for an hour. | Я п'ю каву вже годину.
Future Simple | майбутнє | Підмет + will + початкова форма | I will drink coffee tomorrow. | Я питиму каву завтра.
Future Continuous | буде тривати | Підмет + will be + -ing | I will be drinking coffee at 8am. | Я питиму каву о 8 ранку.
Future Perfect | завершиться | Підмет + will have + третя форма | I will have finished my coffee by 9am. | Я вже доп'ю каву до 9 ранку.
Future Perfect Continuous | триватиме | Підмет + will have been + -ing | I will have been drinking coffee for an hour. | Я питиму каву вже годину (до якогось моменту).`,
  },
  {
    title: 'Займенники: особові',
    text: `Українською | Англійською
Я | I
Ти / Ви | you
Він | he
Вона | she
Воно | it
Ми | we
Вони | they`,
  },
  {
    title: 'Займенники: присвійні',
    text: `Українською | Перед іменником | Самостійно | Приклад
Мій | my | mine | This book is mine.
Твій | your | yours | Is this pen yours?
Його | his | his | This car is his.
Її | her | hers | This bag is hers.
Наш | our | ours | This house is ours.
Їхній | their | theirs | This idea is theirs.`,
  },
  {
    title: 'Артиклі',
    text: `Артикль | Коли
a / an | будь-який один предмет
the | конкретний предмет
— | часто з множиною та незлічуваними словами`,
  },
  {
    title: 'Прийменники: часу',
    text: `Слово | Переклад | Приклад | Переклад прикладу
at | о (годині) | I wake up at 7 o'clock. | Я прокидаюсь о 7 годині.
on | у (день) | We meet on Monday. | Ми зустрічаємось у понеділок.
in | у (місяць/рік) | She was born in June. | Вона народилась у червні.`,
  },
  {
    title: 'Прийменники: місця',
    text: `Слово | Значення | Приклад
in | у, всередині | The keys are in the bag.
on | на поверхні | The book is on the table.
at | у точці | She is at the bus stop.
to | до | We are going to school.
from | з | He is from Ukraine.
into | всередину | She walked into the room.
out of | назовні | He came out of the house.`,
  },
  {
    title: 'Слова: питальні',
    text: `Англійською | Українською | Приклад
What | Що? | What is your name?
Who | Хто? | Who is that man?
Where | Де? | Where do you live?
When | Коли? | When is your birthday?
Why | Чому? | Why are you late?
Which | Який? | Which color do you like?
Whose | Чий? | Whose bag is this?
How | Як? | How are you?
How much | Скільки? | How much is this shirt?
How many | Скільки? | How many books do you have?`,
  },
  {
    title: 'Дієслово: модальні',
    text: `Дієслово | Значення | Приклад
can | можу | I can swim.
could | міг | I could swim when I was five.
may | можна | May I come in?
might | можливо | It might rain today.
must | повинен | You must wear a seatbelt.
should | слід | You should see a doctor.
would | умовність | I would like some tea.`,
  },
  {
    title: 'Слова: маркери часу',
    text: `Слово | Переклад | Час | Приклад
always | завжди | Present Simple | I always drink tea in the morning.
every | кожен | Present Simple | She goes to the gym every day.
now | зараз | Present Continuous | I am reading a book now.
yesterday | вчора | Past Simple | I met her yesterday.
ago | тому | Past Simple | He left two hours ago.
just | щойно | Present Perfect | I have just finished my homework.
already | вже | Present Perfect | She has already left.
yet | ще (в питаннях/запереченнях) | Present Perfect | Have you finished yet?
still | все ще | Present Perfect / Continuous | He is still working.
never | ніколи | Present Perfect | I have never been to Japan.
since | з (моменту) | Present Perfect | I have lived here since 2020.
for | протягом | Present Perfect | I have known him for five years.
tomorrow | завтра | Future Simple | We will meet tomorrow.
next year | наступного року | Future Simple | They will travel next year.`,
  },
  {
    title: 'Речення: умовні',
    text: `Тип | Приклад | Переклад
Реальний факт | If water boils, it evaporates. | Якщо вода закипає, вона випаровується.
Реальне майбутнє | If it rains, I will stay home. | Якщо піде дощ, я залишусь вдома.
Малоймовірна умова | If I had money, I would travel. | Якби в мене були гроші, я б подорожував.
Минуле, яке вже не змінити | If I had studied, I would have passed. | Якби я вчився, я б склав іспит.`,
  },
  {
    title: 'Дієслово: пасивний стан',
    text: `Час | Формула | Приклад | Переклад
Теперішній | am/is/are + третя форма | The letter is written by her. | Лист написаний нею.
Минулий | was/were + третя форма | The letter was written by her. | Лист був написаний нею.
Майбутній | will be + третя форма | The letter will be written by her. | Лист буде написаний нею.`,
  },
  {
    title: 'Скорочення',
    text: `Повна форма | Скорочено
I am | I'm
You are | You're
He is | He's
It is | It's
I will | I'll
do not | don't
does not | doesn't
did not | didn't
cannot | can't
will not | won't
is not | isn't
are not | aren't
was not | wasn't
would not | wouldn't`,
  },
  {
    title: 'Прикметники: ступені порівняння',
    text: `Правило | Приклад | Переклад
1 склад, -y/-er/-ow (+er/-est) | old → older → oldest | старий → старший → найстарший
Інші прикметники (more / most) | beautiful → more beautiful → most beautiful | красивий → красивіший → найкрасивіший
good (виняток) | good → better → best | хороший → кращий → найкращий
bad (виняток) | bad → worse → worst | поганий → гірший → найгірший
far (виняток) | far → farther/further → farthest/furthest | далекий → дальший → найдальший
the... the (чим... тим) | The sooner the better. | Чим швидше, тим краще.
as... as (такий же як) | as tall as his brother | такий же високий, як його брат
not so... as (не такий як) | not so tall as his brother | не такий високий, як його брат
Порівняння в реченні (than) | He is taller than me. | Він вищий за мене.`,
  },
  {
    title: 'Прислівники',
    text: `Прислівник | Переклад | Приклад
today | сьогодні | I am busy today.
soon | незабаром | She will arrive soon.
yesterday | вчора | I called him yesterday.
now | тепер | I am free now.
early | рано | We woke up early.
late | пізно | He came home late.
then | тоді | I was young then.
before | до того як | I had eaten before he arrived.
already | вже | She has already left.
never | ніколи | I have never seen snow.
since | з тих пір як | I have worked here since 2019.
often | часто | We often go to the cinema.
sometimes | іноді | Sometimes I forget my keys.
ever | будь-коли | Have you ever been to Paris?
usually | зазвичай | I usually wake up at 7.
very | дуже | It is very cold today.
quite | досить | The test was quite easy.
too | занадто | This coffee is too hot.
quickly | швидко | She finished the task quickly.
slowly | повільно | He walked slowly.
easily | легко | He passed the exam easily.`,
  },
  {
    title: 'Сполучники',
    text: `Сполучник | Переклад | Приклад
till | поки, до того як | Wait till I come back.
unless | якщо не | I won't go unless you come with me.
therefore | тому | It was raining, therefore we stayed home.
as soon as | тільки-но | Call me as soon as you arrive.
as well as | так само як | She sings as well as she dances.
in order to | для того щоб | He studied hard in order to pass.
both... and | як... так і | Both my sister and I like tea.
neither... nor | ні... ні | Neither he nor she came.
why | чому | I don't know why he left.
who | хто, який | The man who called is my uncle.
whose | чий | The girl whose bag is red is my friend.
what | що | Tell me what happened.
which | котрий | This is the book which I bought.
that | що | I think that he is right.
when | коли | I remember when we met.
where | де | This is the place where I grew up.
how | як | Show me how it works.`,
  },
  {
    title: 'Займенники: зворотні',
    text: `Займенник | Переклад | Приклад
myself | себе, собі (я) | I made this cake myself.
ourselves | себе, собі (ми) | We enjoyed ourselves at the party.
yourself / yourselves | себе, собі (ти/ви) | Take care of yourself.
himself | себе, собі (він) | He hurt himself.
herself | себе, собі (вона) | She talked to herself.
itself | себе, собі (воно) | The cat washed itself.
themselves | себе, собі (вони) | They introduced themselves.`,
  },
  {
    title: 'Займенники: вказівні',
    text: `Займенник | Переклад | Приклад
this | цей, ця, це | This is my phone.
that | той | That is your bag.
these | ці | These are my shoes.
those | ті | Those are her books.
such | такий | I have never seen such a beautiful place.
same | той самий | We go to the same school.`,
  },
  {
    title: 'Займенники: взаємні',
    text: `Займенник | Переклад | Приклад
each other | один одному | They love each other.
one another | один одного | The students helped one another.`,
  },
  {
    title: 'Займенники: неозначені',
    text: `Основа | Слово | Переклад | Приклад
some | somebody | хтось | Somebody is at the door.
some | something | щось | I need something to drink.
some | somewhere | десь | Let's go somewhere quiet.
any | anybody | будь-хто | Is anybody home?
any | anything | будь-що | You can ask me anything.
any | anywhere | будь-де | You can sit anywhere.
every | everybody | кожен | Everybody likes her.
every | everything | все | She knows everything.
every | everywhere | всюди | I looked for it everywhere.
no | nobody | ніхто | Nobody answered the phone.
no | nothing | нічого | There is nothing in the box.
no | nowhere | ніде | The keys are nowhere to be found.`,
  },
  {
    title: 'Займенники: означені',
    text: `Займенник | Переклад | Приклад
both | обидва | Both of them are students.
each | кожний | Each student has a book.
another | інший (ще один) | Can I have another coffee?
other | інший | Where are the other books?`,
  },
  {
    title: 'Займенники: кількісні',
    text: `Займенник | Переклад | Порівняння | Переклад порівняння
many (злічувані) | багато | more — most | більше — найбільше
much (незлічувані) | багато | more — most | більше — найбільше
few | мало | fewer — fewest | менше — найменше
little | мало | less — least | менше — найменше
a few | декілька | — | —
a little | трохи | — | —`,
  },
  {
    title: 'Іменник: відмінки',
    text: `Відмінок | Питання | Прийменник/закінчення | Приклад | Переклад
Родовий | Чий? | 's | This is Anna's book. | Це книга Анни.
Давальний | Кому? | to | I gave the book to Anna. | Я дав книгу Анні.
Знахідний | Кого? Що? | — | I see Anna. | Я бачу Анну.
Орудний | Ким? Чим? | by / with | The letter was written by Anna. | Лист був написаний Анною.`,
  },
  {
    title: 'Іменник: неправильна множина',
    text: `Однина | Переклад | Множина | Переклад | Приклад | Переклад прикладу
man | чоловік | men | чоловіки | Two men are waiting outside. | Двоє чоловіків чекають надворі.
woman | жінка | women | жінки | Three women joined the team. | Три жінки приєднались до команди.
foot | нога (ступня) | feet | ноги (ступні) | My feet hurt after the run. | У мене болять ноги після пробіжки.
mouse | миша | mice | миші | There are mice in the attic. | На горищі є миші.
goose | гусак | geese | гуси | The geese flew south. | Гуси полетіли на південь.
child | дитина | children | діти | The children are playing. | Діти граються.
tooth | зуб | teeth | зуби | She brushed her teeth. | Вона почистила зуби.
person | людина | people | люди | Many people came to the concert. | Багато людей прийшло на концерт.`,
  },
  {
    title: 'Прийменники: інші',
    text: `Прийменник | Переклад | Приклад
about | про, коло, приблизно | Tell me about your day.
after | після, за | We left after dinner.
before | перед, до | Wash your hands before eating.
behind | ззаду, за | The cat is hiding behind the sofa.
between | між | The shop is between the bank and the school.
during | протягом, під час | She fell asleep during the movie.
over | над, через, більше | The plane flew over the city.
under | під, менше, нижче | The cat is under the table.
through | через, крізь | We walked through the park.
without | без | I can't live without coffee.
around | навколо, приблизно | We walked around the lake.
by | біля, для | She was standing by the window.
beside | поряд, коло | He sat beside me.
outside | поза, за | The children are playing outside.
opposite | проти | The bank is opposite the church.
but | крім, але | Everyone came but John.
within | в, всередині, протягом | Please reply within three days.
in front of | перед | The car stopped in front of the house.
according to | згідно з | According to the plan, we start at 9.
because of | через | We stayed home because of the rain.
instead of | замість | Use honey instead of sugar.
out of | з середини | She took the keys out of her bag.
close to | біля, поряд з | The hotel is close to the beach.
due to | завдяки | The delay is due to bad weather.
as far as | до | We walked as far as the bridge.
in spite of | незважаючи на | He went out in spite of the rain.
by means of | за допомогою | They communicated by means of signs.
in case of | у випадку | Break the glass in case of fire.`,
  },
];

export const seedAllRules = async () => {
  for (const rule of rules) {
    try {
      await insertRule(rule.title, rule.text);
      console.log('✅ Додано:', rule.title);
    } catch (e) {
      console.log('❌ Помилка додавання', rule.title, ':', e?.message || e);
    }
  }
  console.log('✅ seedAllRules завершено, додано', rules.length, 'правил');
};
