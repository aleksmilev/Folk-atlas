import { northWestRegions } from './regions/northWest'
import { northCentralRegions } from './regions/northCentral'
import { northEastRegions } from './regions/northEast'
import { southWestRegions } from './regions/southWest'
import { southCentralRegions } from './regions/southCentral'
import { southEastRegions } from './regions/southEast'

export type EthnoCategoryKey =
  | 'music'
  | 'dances'
  | 'rituals'
  | 'food'
  | 'names'
  | 'costumes'
  | 'crafts'
  | 'dialect'
  | 'legends'

export type EthnoCategory = {
  key: EthnoCategoryKey
  title: string
}

export const ETHNO_CATEGORIES: EthnoCategory[] = [
  { key: 'music', title: 'Музика' },
  { key: 'dances', title: 'Танци' },
  { key: 'rituals', title: 'Обреди' },
  { key: 'food', title: 'Традиционни храни и обредни хлябове' },
  { key: 'names', title: 'Регионални наименования на обичаите' },
  { key: 'costumes', title: 'Народни носии и везба' },
  { key: 'crafts', title: 'Традиционни занаяти и бит' },
  { key: 'dialect', title: 'Местен диалект и говор' },
  { key: 'legends', title: 'Легенди, предания и свети места' },
]

const imgGaidaPlayer =
  'https://commons.wikimedia.org/wiki/Special:FilePath/BulgarianKabaGaidaPlayer.jpg?width=800'
const imgDikoIlievFestival =
  'https://commons.wikimedia.org/wiki/Special:FilePath/Diko_Iliev_Festival.jpg?width=800'
const imgHoroDancers =
  'https://commons.wikimedia.org/wiki/Special:FilePath/Bulgarians_dancing_Horo_in_folk_costumes.jpg?width=800'
const imgPogacha =
  'https://commons.wikimedia.org/wiki/Special:FilePath/Pogacha.jpg?width=800'
const imgBanitsa =
  'https://commons.wikimedia.org/wiki/Special:FilePath/Traditional_homemade_Bulgarian_pastry_banitsa.jpg?width=800'
const imgFolkCostumePair =
  'https://commons.wikimedia.org/wiki/Special:FilePath/Bulgarian_folk_costume.jpg?width=800'
const imgFolkCostumeWoman =
  'https://commons.wikimedia.org/wiki/Special:FilePath/Bulgarian_woman_in_traditional_folk_costume.jpg?width=800'
const imgChiprovtsiCarpets =
  'https://commons.wikimedia.org/wiki/Special:FilePath/Chiprovtsi-carpets.jpg?width=800'
const imgLopushanski =
  'https://commons.wikimedia.org/wiki/Special:FilePath/Lopushanski-manastir-1.jpg?width=800'
const imgKlisurski =
  'https://commons.wikimedia.org/wiki/Special:FilePath/Klisurski-manastir.jpg?width=800'
const imgChiprovskiMonastery =
  'https://commons.wikimedia.org/wiki/Special:FilePath/Chiprovski-monastery-from-above.jpg?width=800'
const imgKavalPhoto =
  'https://commons.wikimedia.org/wiki/Special:FilePath/Bulgarian_kaval_in_D%2C_African_blackwood.JPG?width=800'

type RegionEntry = Partial<Record<EthnoCategoryKey, { html: string }>>

const ethnoData: Record<string, RegionEntry> = {
  ...northWestRegions,
  ...northCentralRegions,
  ...northEastRegions,
  ...southWestRegions,
  ...southCentralRegions,
  ...southEastRegions,
  Монтана: {
    music: {
      html: `
        <div class="ethno-loaded-body">
          <h4>Как звучи музиката в област Монтана?</h4>
          <p>Област <strong>Монтана</strong> е част от Северняшката фолклорна област. Тук се срещат две много интересни музикални традиции: старите селски песни и овчарски мелодии от Западна Стара планина (Берковско и Чипровско) и прочутите <strong>северозападни духови оркестри</strong>.</p>

          <div class="ethno-tags">
            <span class="ethno-tag">Духова музика</span>
            <span class="ethno-tag">Дико Илиев</span>
            <span class="ethno-tag">Триставен кавал</span>
            <span class="ethno-tag">Торлашки напеви</span>
          </div>

          <figure class="ethno-figure">
            <img src="${imgKavalPhoto}" alt="Традиционен български кавал">
            <figcaption><strong>Фиг. 1.</strong> Български кавал — един от най-старите овчарски инструменти, на който се свирят бавни трапезни и седенкарски мелодии.</figcaption>
          </figure>

          <h4>Народни песни и инструменти</h4>
          <ul>
            <li><strong>Жътварски и седенкарски песни:</strong> В планинските села около Чипровци, Берковица и Георги Дамяново жените пеят „на отпяване“ — две групи си отговарят в песента.</li>
            <li><strong>Обредни песни:</strong> За Коледа, Лазаровден и обичая „Пеперуда“ (за дъжд) се пеят кратки, лесни за запомняне мелодии.</li>
            <li><strong>Традиционни инструменти:</strong> Освен <em>кавал</em>, тук често звучат <em>дудук</em>, <em>гайда</em>, <em>гъдулка</em> и <em>овчарска свирка</em>.</li>
            <li><strong>„Торлашки напеви“:</strong> Известна местна фолклорна формация, съхраняваща автентичните песни от Северозапада.</li>
          </ul>

          <figure class="ethno-figure">
            <img src="${imgGaidaPlayer}" alt="Български гайдар в народна носия">
            <figcaption><strong>Фиг. 2.</strong> Изпълнител на традиционна българска гайда — един от най-обичаните народни инструменти на съборите и празниците.</figcaption>
          </figure>

          <h4>Духовата музика и „Дунавско хоро“</h4>
          <p>В края на XIX век в Монтанско навлизат медните духови инструменти (тромпет, флигорна, туба, барабан). Композиторът и диригент <strong>Дико Илиев</strong> (1898–1984) създава жанра „хоро за духов оркестър“. Неговото <strong>„Дунавско хоро“</strong> и до днес звучи на всяка Нова година в цяла България!</p>

          <figure class="ethno-figure">
            <img src="${imgDikoIlievFestival}" alt="Празници на духовите оркестри Дико Илиев в Монтана">
            <figcaption><strong>Фиг. 3.</strong> Международните празници на духовите оркестри „Дико Илиев“ в Монтана — духови музики и дефилета на площад „Жеравица“.</figcaption>
          </figure>

          <div class="ethno-info-box">
            <strong>Знаеш ли, че...?</strong><br>
            На празниците „Дико Илиев“ в Монтана има и специален детски конкурс за рисунки, наречен <em>„Тъпан бие, хоро се вие“</em>, а високите провиквания по време на жътва и хоро местните хора наричат <em>„окане“</em>!
          </div>

          <p class="ethno-sources">Източници: <a href="http://e-severozapad.montanalib.com/" target="_blank" rel="noopener noreferrer">е-Северозапад</a>, <a href="https://www.montana-wof.eu/" target="_blank" rel="noopener noreferrer">Празници „Дико Илиев“</a>, <a href="https://www.montana.bg/" target="_blank" rel="noopener noreferrer">Община Монтана</a></p>
        </div>
      `,
    },
    dances: {
      html: `
        <div class="ethno-loaded-body">
          <h4>Бързи, живи и пружиниращи хора̀</h4>
          <p>Танците в област <strong>Монтана</strong> принадлежат към Северняшката танцова област. Те се отличават с много енергия, лекота, ситни стъпки и пружиниране в коленете.</p>

          <div class="ethno-tags">
            <span class="ethno-tag">Дайчово хоро</span>
            <span class="ethno-tag">Еленино хоро</span>
            <span class="ethno-tag">Шира</span>
            <span class="ethno-tag">Влашко хоро</span>
          </div>

          <figure class="ethno-figure">
            <img src="${imgHoroDancers}" alt="Хора в народни носии играят хоро">
            <figcaption><strong>Фиг. 1.</strong> Българско хоро — танцьори в традиционни народни носии, хванати за ръце в общ танц.</figcaption>
          </figure>

          <h4>Кои са най-известните хора̀ в Монтанско?</h4>
          <ul>
            <li><strong>Дайчово хоро (размер 9/8):</strong> Едно от най-обичаните и бързи хора̀, което се играе на сватби и събори под съпровода на духов оркестър.</li>
            <li><strong>Еленино хоро (размер 13/16):</strong> Динамично хоро с характерни подскоци, прочуто и чрез музиката на Дико Илиев.</li>
            <li><strong>Копаница (размер 11/16) и Пайдушко хоро (5/8):</strong> Срещат се в почти всяко село от общините Монтана, Берковица, Лом и Чипровци.</li>
            <li><strong>Ситно влашко хоро и Шира (2/4):</strong> Много бързи хора̀ със ситни, резки движения на краката и весели подвиквания.</li>
          </ul>

          <div class="ethno-info-box">
            <strong>Любопитно за ученици:</strong><br>
            На мегдана хората се играят смесено — момичета и момчета, хванати за ръце или за пояс. Всяка година на Националния фолклорен събор <em>„Под Копрен“</em> в Чипровския Балкан и на читалищните празници в 11-те общини стотици деца и възрастни излизат на общо хоро!
          </div>

          <p class="ethno-sources">Източници: <a href="http://e-severozapad.montanalib.com/" target="_blank" rel="noopener noreferrer">е-Северозапад</a>, <a href="https://www.montana.bg/" target="_blank" rel="noopener noreferrer">Община Монтана</a>, <a href="http://oblastmontana.org/" target="_blank" rel="noopener noreferrer">Областна администрация Монтана</a></p>
        </div>
      `,
    },
    rituals: {
      html: `
        <div class="ethno-loaded-body">
          <h4>Празничният календар в Северозапада</h4>
          <p>В миналото хората в 11-те общини на област Монтана са спазвали строго народния календар, за да си пожелаят здраве, дъжд и богата реколта. Много от тези обичаи днес се пазят живи от местните читалища.</p>

          <div class="ethno-tags">
            <span class="ethno-tag">Коледуване</span>
            <span class="ethno-tag">Сурвакари</span>
            <span class="ethno-tag">Лазарица</span>
            <span class="ethno-tag">Пеперуда</span>
          </div>

          <h4>Най-интересните обичаи през годината</h4>
          <ul>
            <li><strong>Бъдни вечер и Коледа:</strong> Коледарите обикалят къщите през нощта, пеят благословии за здраве и получават обредни краваи.</li>
            <li><strong>Зимни маскарадни игри:</strong> Мъже, облечени в страшни костюми с хлопки и маски, гонят злите духове и студа, за да дойде плодородна пролет.</li>
            <li><strong>Лазарица и Цветница:</strong> Момичетата (лазарки) се обличат в празнични носии, обикалят селото с кошнички и пеят песни за любов и берекет.</li>
            <li><strong>Гергьовден (6 май):</strong> Вратите се кичат с зеленина и цветя, връзват се люлки за здраве и се прави курбан.</li>
            <li><strong>„Пеперуда“ (за дъжд):</strong> През сушаво лято момиче се окичва цялото със зелени клони и билки и обикаля с песни, а стопаните я поливат с вода, за да завали дъжд.</li>
          </ul>

          <div class="ethno-info-box">
            <strong>Музейна следа:</strong><br>
            В Регионалния исторически музей – Монтана (в <em>Михайловата къща</em>, експозиция <em>„В света на баба и дядо“</em>) можете да видите предмети, използвани именно по време на тези празници преди повече от 100 години.
          </div>

          <p class="ethno-sources">Източници: <a href="http://e-severozapad.montanalib.com/" target="_blank" rel="noopener noreferrer">е-Северозапад</a>, <a href="https://montanahm.eu/" target="_blank" rel="noopener noreferrer">РИМ – Монтана</a>, <a href="https://montanalib.com/" target="_blank" rel="noopener noreferrer">РБ „Гео Милев“</a></p>
        </div>
      `,
    },
    food: {
      html: `
        <div class="ethno-loaded-body">
          <h4>Традиционна трапеза и обредни хлябове</h4>
          <p>Храната в област Монтана съчетава вкусовете на Дунавската равнина и Балкана — царевични и пшенични печива, млечни продукти, боб и домашни гозби. Хлябът заема най-почетното място на всеки празник.</p>

          <div class="ethno-tags">
            <span class="ethno-tag">Содена питка</span>
            <span class="ethno-tag">Коледарски краваи</span>
            <span class="ethno-tag">Тиквеник и орешник</span>
            <span class="ethno-tag">Сватбен колач</span>
          </div>

          <figure class="ethno-figure">
            <img src="${imgPogacha}" alt="Традиционна празнична погача">
            <figcaption><strong>Фиг. 1.</strong> Празнична обредна погача с традиционна плетена и пластична украса от тесто.</figcaption>
          </figure>

          <h4>Обредни хлябове за празниците</h4>
          <ul>
            <li><strong>Бъдни вечер (постна трапеза):</strong> Меси се <em>содена питка (вечерник / боговица)</em>, украсена с фигурки от тесто — кръст, житни класове, бъклица или агънца за плодородие. На масата се слагат още баница, тиквеник, орешник и сушени чушки с боб.</li>
            <li><strong>Коледарски краваи:</strong> Плетени кръгли хлябове с дупка по средата, които се даряват на коледарите.</li>
            <li><strong>Гергьовденски хляб и Сватбен колач:</strong> Богато украсени с тестени пиленца, цветя и слънца.</li>
          </ul>

          <h4>Местни специалитети</h4>
          <p>По селата в Предбалкана за зимните празници се приготвят свинско с кисело зеле и традиционното за региона <em>„пържено“</em> (месо от домашно прасе), а през лятото — печени чушки с извара, качамак и домашни млечни ястия.</p>

          <figure class="ethno-figure">
            <img src="${imgBanitsa}" alt="Домашна българска баница">
            <figcaption><strong>Фиг. 2.</strong> Традиционна домашна вита баница — неизменна част от празничната трапеза.</figcaption>
          </figure>

          <div class="ethno-info-box">
            <strong>Знаеш ли, че...?</strong><br>
            Всяка година читалищата в Монтанско организират конкурси и изложби на обредни хлябове, където баби показват на децата как от тесто се правят символи на слънцето и нивата!
          </div>

          <p class="ethno-sources">Източници: <a href="http://e-severozapad.montanalib.com/" target="_blank" rel="noopener noreferrer">е-Северозапад</a>, <a href="https://montanahm.eu/" target="_blank" rel="noopener noreferrer">РИМ – Монтана</a></p>
        </div>
      `,
    },
    names: {
      html: `
        <div class="ethno-loaded-body">
          <h4>Различни имена за един и същ обичай</h4>
          <p>В България един и същ празник често има различни местни имена в различните краища на страната. В област Монтана и Северозапада хората използват много интересни и старинни названия!</p>

          <div class="ethno-tags">
            <span class="ethno-tag">Додола = Пеперуда</span>
            <span class="ethno-tag">Поклади = Сирни заговезни</span>
            <span class="ethno-tag">Бъдняк</span>
          </div>

          <h4>Речник на местните названия в Монтанско</h4>
          <ul>
            <li><strong>„Додола“ (вместо „Пеперуда“):</strong> Обичаят за измолване на дъжд през лятото. В много села в Монтанско и при торлаците го наричат <em>Додола</em>.</li>
            <li><strong>„Поклади“ / „Прошка“ (вместо „Сирни заговезни“):</strong> Празникът, на който по-младите искат прошка от по-старите и се палят големи огньове.</li>
            <li><strong>„Бъдняк“ (за Бъдни вечер):</strong> Дъбовото или крушовото дърво, което гори в огнището през цялата нощ, за да донесе топлина и здраве.</li>
            <li><strong>„Сурвакари“ / „Кукери“:</strong> Маскирани дружини, които в различните села в Северозапада носят различни имена според времето, когато излизат (около Нова година или Сирни заговезни).</li>
          </ul>

          <div class="ethno-info-box">
            <strong>Изследователска задача:</strong><br>
            Попитай баба и дядо как наричат празниците в техния край — така ще откриеш как се променят думите между различните области в България!
          </div>

          <p class="ethno-sources">Източници: <a href="http://e-severozapad.montanalib.com/" target="_blank" rel="noopener noreferrer">е-Северозапад</a>, <a href="https://www.museology.bg/bg/museums/i103/%D0%B8%D1%81%D1%82%D0%BE%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8-%D0%BC%D1%83%D0%B7%D0%B5%D0%B9-%D1%87%D0%B8%D0%BF%D1%80%D0%BE%D0%B2%D1%86%D0%B8.html" target="_blank" rel="noopener noreferrer">Исторически музей – Чипровци</a></p>
        </div>
      `,
    },
    costumes: {
      html: `
        <div class="ethno-loaded-body">
          <h4>Народните носии в Берковско, Чипровско и Монтанско</h4>
          <p>Област Монтана е известна със своята <strong>двупрестилчена женска носия</strong> и <strong>белодрешна мъжка носия</strong>, но в планинските райони и при каракачаните в Берковско се срещат и сукманени костюми.</p>

          <div class="ethno-tags">
            <span class="ethno-tag">Двупрестилчена носия</span>
            <span class="ethno-tag">Бръчник</span>
            <span class="ethno-tag">Белодрешна носия</span>
            <span class="ethno-tag">Богата везба</span>
          </div>

          <figure class="ethno-figure">
            <img src="${imgFolkCostumePair}" alt="Български мъжка и женска народна носия">
            <figcaption><strong>Фиг. 1.</strong> Традиционни български женска и мъжка народна носия, представени на фолклорен събор.</figcaption>
          </figure>

          <h4>Как изглежда женската носия?</h4>
          <ul>
            <li><strong>Две престилки:</strong> Отпред се носи шарена престилка, а отзад — силно нагъната (плисирана) задна престилка, наречена <strong>„бръчник“</strong> или вълненик.</li>
            <li><strong>Риза с везба:</strong> Бяла памучна риза с богата бродерия по ръкавите, пазвата и полите — в тъмночервено, зелено, черно и жълто, с геометрични и растителни мотиви.</li>
            <li><strong>Накити:</strong> Момински венци, пендари (монети) и мъниста.</li>
          </ul>

          <h4>Как изглежда мъжката носия?</h4>
          <ul>
            <li><strong>Белодрешна носия:</strong> Тесни бели вълнени панталони (<em>беневреци</em> или <em>чешири</em>), дълга бяла риза и широк червен вълнен пояс.</li>
            <li><strong>Калпак и цървули:</strong> На главата се носи черен овчи калпак, а на краката — кожени цървули с навои и шарени калцуни.</li>
          </ul>

          <figure class="ethno-figure">
            <img src="${imgFolkCostumeWoman}" alt="Детайли от женска народна носия и везба">
            <figcaption><strong>Фиг. 2.</strong> Автентична женска народна носия с богата везба, престилка и традиционни накити.</figcaption>
          </figure>

          <div class="ethno-info-box">
            <strong>Къде можеш да ги видиш на живо?</strong><br>
            В <strong>Етнографския музей в Берковица</strong> (в Сърбинската къща) са изложени автентични народни носии, накити и каракачански костюми, а в <strong>Катеринината къща в Чипровци</strong> — облеклото на местните торлаци.
          </div>

          <p class="ethno-sources">Източници: <a href="https://www.berkovitsa.bg/%D0%B5%D1%82%D0%BD%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D1%81%D0%BA%D0%B8-%D0%BC%D1%83%D0%B7%D0%B5%D0%B9-%D0%B3%D1%80%D0%B0%D0%B4-%D0%B1%D0%B5%D1%80%D0%BA%D0%BE%D0%B2%D0%B8%D1%86%D0%B0/" target="_blank" rel="noopener noreferrer">Етнографски музей – Берковица</a>, <a href="https://www.btsbg.org/100nto/istoricheski-muzey-3" target="_blank" rel="noopener noreferrer">ИМ Чипровци</a></p>
        </div>
      `,
    },
    crafts: {
      html: `
        <div class="ethno-loaded-body">
          <h4>Чипровските килими и старите занаяти</h4>
          <p>Област Монтана е дом на някои от най-прочутите български занаяти. Най-известен в целия свят е <strong>чипровският килим</strong>, който през <strong>2014 г.</strong> е включен в списъка на <strong>ЮНЕСКО</strong> за световно нематериално културно наследство!</p>

          <div class="ethno-tags">
            <span class="ethno-tag">ЮНЕСКО (2014)</span>
            <span class="ethno-tag">Чипровски килими</span>
            <span class="ethno-tag">Берковска керамика</span>
            <span class="ethno-tag">Златарство</span>
          </div>

          <figure class="ethno-figure">
            <img src="${imgChiprovtsiCarpets}" alt="Чипровски килими в Историческия музей">
            <figcaption><strong>Фиг. 1.</strong> Ръчно тъкани двулицеви чипровски килими с характерните геометрични орнаменти (канатица и дървото на живота).</figcaption>
          </figure>

          <h4>Тайната на чипровските килими</h4>
          <ul>
            <li><strong>Две еднакви лица:</strong> Килимите се тъкат ръчно на вертикален стан от чиста вълна и изглеждат абсолютно еднакво и от двете страни!</li>
            <li><strong>Естествени багрила:</strong> В миналото вълната се боядисвала с растения — в двора на <em>Катеринината къща</em> в Чипровци и днес има „жива колекция“ от тези багрилни растения.</li>
            <li><strong>Символи:</strong> Орнаментите имат специални имена и значения — например <em>„канатица“</em> (символ на семейството и закрилата) и <em>„дървото на живота“</em>.</li>
          </ul>

          <h4>Занаятите на Берковица и Чипровци</h4>
          <p>В <strong>Етнографския музей – Берковица</strong> са представени <strong>берковското грънчарство</strong>, <strong>медникарството (бакърджийството)</strong>, дърворезбата и <strong>свиларството</strong> (производството на коприна). Чипровци пък е прочуто още от XVI–XVII век със своето рударство и прочутата <strong>Чипровска златарска школа</strong>.</p>

          <div class="ethno-info-box">
            <strong>Любопитно от Сърбинската къща (Берковица):</strong><br>
            Още в края на XIX век майсторите направили истинска вътрешна баня с керамични гърнета в стената, които затопляли водата от печката в кухнята, както и мивка с керамична канализация!
          </div>

          <p class="ethno-sources">Източници: <a href="https://www.btsbg.org/100nto/istoricheski-muzey-3" target="_blank" rel="noopener noreferrer">БТС / ИМ Чипровци</a>, <a href="https://www.museology.bg/bg/museums/i103/%D0%B8%D1%81%D1%82%D0%BE%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8-%D0%BC%D1%83%D0%B7%D0%B5%D0%B9-%D1%87%D0%B8%D0%BF%D1%80%D0%BE%D0%B2%D1%86%D0%B8.html" target="_blank" rel="noopener noreferrer">Museology.bg</a>, <a href="https://www.berkovitsa.bg/%D0%B5%D1%82%D0%BD%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D1%81%D0%BA%D0%B8-%D0%BC%D1%83%D0%B7%D0%B5%D0%B9-%D0%B3%D1%80%D0%B0%D0%B4-%D0%B1%D0%B5%D1%80%D0%BA%D0%BE%D0%B2%D0%B8%D1%86%D0%B0/" target="_blank" rel="noopener noreferrer">Община Берковица</a></p>
        </div>
      `,
    },
    dialect: {
      html: `
        <div class="ethno-loaded-body">
          <h4>Как говорят хората в Монтанско?</h4>
          <p>Говорът в област Монтана принадлежи към <strong>северозападните български говори</strong>, а в планинските райони (около Чипровци и Георги Дамяново) се среща и колоритният <strong>торлашки диалект</strong>.</p>

          <div class="ethno-tags">
            <span class="ethno-tag">Екав говор</span>
            <span class="ethno-tag">Торлашки диалект</span>
            <span class="ethno-tag">Старинни думи</span>
          </div>

          <h4>По какво ще го познаеш веднага?</h4>
          <ul>
            <li><strong>„Е“ вместо „Я“:</strong> В Северозапада често се казва <em>„бел“</em> (бял), <em>„млеко“</em> (мляко), <em>„леб“</em> (хляб).</li>
            <li><strong>Особени глаголни окончания и кратки думи:</strong> Речта е много жива, бърза и изразителна, с изпускане на отделни звукове в края на думите.</li>
          </ul>

          <h4>Малък речник на местните думи</h4>
          <ul>
            <li><strong>„Орати“</strong> — говори, приказва</li>
            <li><strong>„Убаво“</strong> — хубаво</li>
            <li><strong>„Пешкир“</strong> — кърпа за лице или ръце</li>
            <li><strong>„Кошуля“</strong> — риза</li>
            <li><strong>„Къде одиш?“</strong> — Къде отиваш?</li>
          </ul>

          <div class="ethno-info-box">
            <strong>Пазители на словото:</strong><br>
            В отдел „Краезнание“ на Регионална библиотека „Гео Милев“ – Монтана и портала <em>„е-Северозапад“</em> се събират местни приказки, песни и думи от всички 11 общини, за да не се забравят!
          </div>

          <p class="ethno-sources">Източници: <a href="https://montanalib.com/" target="_blank" rel="noopener noreferrer">РБ „Гео Милев“ – Монтана</a>, <a href="http://e-severozapad.montanalib.com/" target="_blank" rel="noopener noreferrer">е-Северозапад</a>, <a href="https://montanahm.eu/" target="_blank" rel="noopener noreferrer">РИМ – Монтана</a></p>
        </div>
      `,
    },
    legends: {
      html: `
        <div class="ethno-loaded-body">
          <h4>Свети места, манастири и древни крепости</h4>
          <p>Област Монтана пази хилядолетна история — от римската крепост <strong>„Калето“</strong> (дало името на града — <em>Montana</em>) до старите български манастири в Западна Стара планина.</p>

          <div class="ethno-tags">
            <span class="ethno-tag">Крепост „Калето“</span>
            <span class="ethno-tag">Чипровски манастир</span>
            <span class="ethno-tag">Лопушански манастир</span>
            <span class="ethno-tag">Клисурски манастир</span>
          </div>

          <figure class="ethno-figure">
            <img src="${imgLopushanski}" alt="Лопушански манастир">
            <figcaption><strong>Фиг. 1.</strong> Лопушанският манастир „Св. Йоан Предтеча“ край с. Георги Дамяново — едно от най-красивите духовни средища в Северозапада.</figcaption>
          </figure>

          <h4>Най-известните места и предания</h4>
          <ul>
            <li><strong>Чипровски манастир „Св. Йоан Рилски“:</strong> Основан през X век, той е бил важно книжовно средище и опора по време на Чипровското въстание (1688 г.).</li>
            <li><strong>Лопушански манастир „Св. Йоан Предтеча“:</strong> Според преданията съществува още от Второто българско царство и е бил любимо място за вдъхновение на писателя Иван Вазов.</li>
            <li><strong>Клисурски манастир „Св. св. Кирил и Методий“:</strong> Действащ манастир от XII век в полите на връх Тодорини кукли край Вършец и Берковица.</li>
            <li><strong>Антична крепост „Калето“ и Лапидариумът в Монтана:</strong> Разкриват римския град <em>Montana</em>, а в Регионалния исторически музей се пазят над 60 000 културни ценности!</li>
          </ul>

          <figure class="ethno-figure">
            <img src="${imgKlisurski}" alt="Клисурски манастир">
            <figcaption><strong>Фиг. 2.</strong> Клисурският манастир „Св. св. Кирил и Методий“ — сгушен в красивата планина край Берковица.</figcaption>
          </figure>

          <figure class="ethno-figure">
            <img src="${imgChiprovskiMonastery}" alt="Чипровски манастир">
            <figcaption><strong>Фиг. 3.</strong> Чипровският манастир „Св. Йоан Рилски“ в Западна Стара планина.</figcaption>
          </figure>

          <p class="ethno-sources">Източници: <a href="https://montanahm.eu/" target="_blank" rel="noopener noreferrer">РИМ – Монтана</a>, <a href="http://e-severozapad.montanalib.com/" target="_blank" rel="noopener noreferrer">е-Северозапад</a>, <a href="http://oblastmontana.org/" target="_blank" rel="noopener noreferrer">Областна администрация Монтана</a></p>
        </div>
      `,
    },
  },
}

export function getCategoryHTML(
  region: string,
  categoryKey: EthnoCategoryKey,
  categoryTitle: string,
): string {
  const regionInfo = ethnoData[region]
  const item = regionInfo?.[categoryKey]
  if (item) {
    return item.html
  }

  return `
    <div class="ethno-loaded-body">
      <h4>${categoryTitle} — област ${region}</h4>
      <p>Заредена информация за специфичните за област <strong>${region}</strong> традиции в категория „${categoryTitle}“.</p>
      <div class="ethno-info-box">
        Тук се визуализират архивните и теренните данни за област ${region}.
      </div>
    </div>
  `
}
