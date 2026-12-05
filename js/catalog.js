import { svg } from "./util.js";

export var ICONS = {
    field: svg('<rect x="1.75" y="3.75" width="12.5" height="8.5" rx="1.5"></rect><path d="M5.2 6.1v3.8"></path>'),
    label: svg('<path d="M2.25 4.25h11.5"></path><path d="M2.25 8h7.5"></path><path d="M2.25 11.75h10"></path>'),
    check: svg('<rect x="2.25" y="2.25" width="11.5" height="11.5" rx="2"></rect><path d="M4.6 8.15 7 10.45 11.55 5.55"></path>'),
    checkSwitch: svg('<rect x="1.75" y="5" width="12.5" height="6" rx="3"></rect><circle class="icon-fill" cx="6" cy="8" r="2"></circle>'),
    checkTumbler: svg('<rect x="1.5" y="4.5" width="13" height="7" rx="2"></rect><path d="M3.2 8h4.2M9.4 6.2h3.2v3.6H9.4z"></path>'),
    radio: svg('<circle cx="8" cy="8" r="5.25"></circle><circle class="icon-fill" cx="8" cy="8" r="2.15"></circle>'),
    progress: svg('<rect x="1.75" y="5.5" width="12.5" height="5" rx="2.5"></rect><path d="M1.75 8h7"></path>'),
    track: svg('<path d="M2 8h12"></path><circle cx="9" cy="8" r="2.2"></circle>'),
    picture: svg('<rect x="1.75" y="2.5" width="12.5" height="11" rx="1.5"></rect><circle class="icon-fill" cx="5.4" cy="6.15" r="1.05"></circle><path d="M2.4 11.6 5.9 8.5l2.15 1.7 1.9-1.45 3.55 2.85"></path>'),
    calendar: svg('<rect x="2" y="2.5" width="12" height="11" rx="1.25"></rect><path d="M2 6h12M6 6v7.5M10 6v7.5"></path>'),
    stub: svg('<rect x="2.25" y="2.75" width="11.5" height="10.5" rx="1.5" stroke-dasharray="2.2 1.5"></rect><path d="M4.5 8h7"></path>'),
    group: svg('<rect x="1.75" y="2.25" width="12.5" height="11.5" rx="1.5"></rect><path d="M1.75 6h12.5"></path>'),
    commands: svg('<rect x="1.25" y="4.75" width="13.5" height="6.5" rx="1.25"></rect><rect class="icon-fill" x="3.05" y="6.45" width="2.1" height="3.1" rx="0.35"></rect><rect class="icon-fill" x="6.95" y="6.45" width="2.1" height="3.1" rx="0.35"></rect><rect class="icon-fill" x="10.85" y="6.45" width="2.1" height="3.1" rx="0.35"></rect>'),
    pages: svg('<path d="M2 5.5h5.5V3.5H13.5V12.5H2.5V5.5"></path><path d="M2.5 5.5H8"></path>'),
    page: svg('<path d="M3 4.5h6V3h4v10H3z"></path>'),
    buttons: svg('<rect x="1.5" y="5.5" width="5.5" height="5" rx="1"></rect><rect x="9" y="5.5" width="5.5" height="5" rx="1"></rect>'),
    columns: svg('<rect x="1.75" y="2.5" width="12.5" height="11" rx="1"></rect><path d="M1.75 6.25h12.5M6.5 6.25V13.5M10.5 6.25V13.5"></path>'),
    popup: svg('<rect x="1.75" y="4" width="12.5" height="8" rx="1.25"></rect><path d="M10 6.5 12.2 8 10 9.5"></path>'),
    context: svg('<path d="M3 3.5h10v7.5H8.5L6 13.2V11H3z"></path>'),
    button: svg('<rect x="1.5" y="4.75" width="13" height="6.5" rx="3.25"></rect>'),
    link: svg('<path d="M3 11.5 8.2 4.2"></path><path d="M4 12.2h8"></path>'),
    table: svg('<rect x="1.75" y="2.25" width="12.5" height="11.5" rx="1.25"></rect><path d="M1.75 6h12.5M1.75 9.75h12.5M6.4 2.25v11.5"></path>'),
    search: svg('<circle cx="7" cy="7" r="3.2"></circle><path d="M9.4 9.4 13 13"></path>'),
    status: svg('<path d="M2.5 5h11"></path><path d="M2.5 8h8"></path><path d="M2.5 11h6"></path>'),
    form: svg('<rect x="2" y="1.75" width="12" height="12.5" rx="1.5"></rect><path d="M2 5.25h12"></path>')
  };

export var ALL_KINDS = [
    { group: "Поля", id: "input", label: "Поле ввода", view: "ПолеВвода", canvas: "field", icon: "field" },
    { group: "Поля", id: "labelField", label: "Поле надписи", view: "ПолеНадписи", canvas: "labelField", icon: "label" },
    { group: "Поля", id: "checkbox", label: "Поле флажка", view: "ПолеФлажка", canvas: "checkbox", icon: "check" },
    { group: "Поля", id: "radio", label: "Поле переключателя", view: "ПолеПереключателя", canvas: "radio", icon: "radio" },
    { group: "Поля", id: "progress", label: "Поле индикатора", view: "ПолеИндикатора", canvas: "progress", icon: "progress" },
    { group: "Поля", id: "track", label: "Поле полосы регулирования", view: "ПолеПолосыРегулирования", canvas: "track", icon: "track" },
    { group: "Поля", id: "pictureField", label: "Поле картинки", view: "ПолеКартинки", canvas: "pictureField", icon: "picture" },
    { group: "Поля", id: "calendar", label: "Поле календаря", view: "ПолеКалендаря", canvas: "calendar", icon: "calendar" },
    { group: "Поля", id: "period", label: "Поле периода", view: "ПолеПериода", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "textDoc", label: "Поле текстового документа", view: "ПолеТекстовогоДокумента", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "spreadsheet", label: "Поле табличного документа", view: "ПолеТабличногоДокумента", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "formatted", label: "Поле форматированного документа", view: "ПолеФорматированногоДокумента", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "html", label: "Поле HTML-документа", view: "ПолеHTMLДокумента", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "pdf", label: "Поле PDF-документа", view: "ПолеPDFДокумента", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "chart", label: "Поле диаграммы", view: "ПолеДиаграммы", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "gantt", label: "Поле диаграммы Ганта", view: "ПолеДиаграммыГанта", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "dendrogram", label: "Поле дендрограммы", view: "ПолеДендрограммы", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "geo", label: "Поле географической схемы", view: "ПолеГеографическойСхемы", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "schema", label: "Поле графической схемы", view: "ПолеГрафическойСхемы", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "planner", label: "Поле планировщика", view: "ПолеПланировщика", canvas: "stub", icon: "stub" },
    { group: "Группы", id: "group", label: "Обычная группа", view: "ОбычнаяГруппа", canvas: "group", icon: "group" },
    { group: "Группы", id: "commands", label: "Командная панель", view: "КоманднаяПанель", canvas: "commands", icon: "commands" },
    { group: "Группы", id: "pages", label: "Страницы", view: "Страницы", canvas: "pages", icon: "pages" },
    { group: "Группы", id: "page", label: "Страница", view: "Страница", canvas: "page", icon: "page" },
    { group: "Группы", id: "buttonGroup", label: "Группа кнопок", view: "ГруппаКнопок", canvas: "buttonGroup", icon: "buttons" },
    { group: "Группы", id: "columnGroup", label: "Группа колонок", view: "ГруппаКолонок", canvas: "columnGroup", icon: "columns" },
    { group: "Группы", id: "popup", label: "Подменю", view: "Подменю", canvas: "popup", icon: "popup" },
    { group: "Группы", id: "context", label: "Контекстное меню", view: "КонтекстноеМеню", canvas: "context", icon: "context" },
    { group: "Кнопки", id: "button", label: "Обычная кнопка", view: "ОбычнаяКнопка", canvas: "button", icon: "button" },
    { group: "Кнопки", id: "commandButton", label: "Кнопка командной панели", view: "КнопкаКоманднойПанели", canvas: "commandButton", icon: "button" },
    { group: "Кнопки", id: "hyperlink", label: "Гиперссылка", view: "Гиперссылка", canvas: "hyperlink", icon: "link" },
    { group: "Кнопки", id: "commandHyperlink", label: "Гиперссылка командной панели", view: "ГиперссылкаКоманднойПанели", canvas: "commandHyperlink", icon: "link" },
    { group: "Таблица", id: "table", label: "Таблица", view: "ТаблицаФормы", canvas: "table", icon: "table" },
    { group: "Декорации", id: "decorationLabel", label: "Декорация-надпись", view: "Надпись", canvas: "label", icon: "label" },
    { group: "Декорации", id: "decorationPicture", label: "Декорация-картинка", view: "Картинка", canvas: "decorationPicture", icon: "picture" },
    { group: "Дополнения", id: "search", label: "Строка поиска", view: "ОтображениеСтрокиПоиска", canvas: "search", icon: "search" },
    { group: "Дополнения", id: "searchControl", label: "Управление поиском", view: "УправлениеПоиском", canvas: "searchControl", icon: "search" },
    { group: "Дополнения", id: "viewStatus", label: "Состояние просмотра", view: "ОтображениеСостоянияПросмотра", canvas: "viewStatus", icon: "status" }
  ];

export var TYPES = {};

export var CONTAINERS = {
    group: true,
    commands: true,
    pages: true,
    page: true,
    buttonGroup: true,
    columnGroup: true,
    popup: true,
    context: true,
    table: true
  };

export var FLOW_TYPES = {
    group: true,
    commands: true,
    pages: true,
    page: true,
    buttonGroup: true,
    columnGroup: true,
    popup: true,
    table: true
  };

export var BUTTON_TYPES = {
    button: true,
    commandButton: true,
    hyperlink: true,
    commandHyperlink: true
  };

export var BUTTON_KIND_PAIRS = [
    ["button", "Обычная кнопка"],
    ["commandButton", "Кнопка командной панели"],
    ["hyperlink", "Гиперссылка"],
    ["commandHyperlink", "Гиперссылка командной панели"]
  ];

export var ONE_C_INSPECTOR = {
    checkbox: { title: "Флажок 1С", note: "Поле формы · Флажок" },
    radio: { title: "Переключатель 1С", note: "Поле формы · Переключатель" },
    table: { title: "Таблица 1С", note: "Таблица формы" },
    calendar: { title: "Календарь 1С", note: "Поле формы · Календарь" },
    group: { title: "Группа 1С", note: "Обычная группа формы" },
    page: { title: "Вкладка 1С", note: "Страница группы страниц" }
  };

export var PALETTE_KINDS = {
    checkbox: true,
    radio: true,
    calendar: true,
    group: true,
    page: true,
    button: true,
    hyperlink: true,
    table: true
  };

export var CATALOG = ALL_KINDS.filter(function (item) {
    return PALETTE_KINDS[item.id];
  });

ALL_KINDS.forEach(function (item) {
    TYPES[item.id] = item;
  });
