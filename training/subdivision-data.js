/* Curated factual administrative/geographic names. Completed sets are explicit;
   source links distinguish state/province/prefecture/region and historic groups. */
const slug=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const rows=(code,dataset,kind,source,list)=>list.split('|').map(name=>({
 id:code+'-'+slug(dataset)+'-'+slug(name),name,code,dataset,kind,source
}));
export const SUBDIVISIONS=[
 ...rows('US','50 states','state','https://www.census.gov/library/reference/code-lists/ansi/ansi-codes-for-states.html','Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming'),
 ...rows('US','federal district','federal district','https://data.census.gov/profile?q=United+States','District of Columbia'),
 ...rows('CA','10 provinces','province','https://www.canada.ca/en/immigration-refugees-citizenship/services/settle-canada/land-climate.html','Alberta|British Columbia|Manitoba|New Brunswick|Newfoundland and Labrador|Nova Scotia|Ontario|Prince Edward Island|Quebec|Saskatchewan'),
 ...rows('CA','3 territories','territory','https://www.canada.ca/en/immigration-refugees-citizenship/services/settle-canada/land-climate.html','Northwest Territories|Nunavut|Yukon'),
 ...rows('DE','16 federal states','federal state','https://www.deutschland.de/en/topic/politics/germany-europe/federal-states','Baden-Württemberg|Bavaria|Berlin|Brandenburg|Bremen|Hamburg|Hesse|Mecklenburg-Western Pomerania|Lower Saxony|North Rhine-Westphalia|Rhineland-Palatinate|Saarland|Saxony|Saxony-Anhalt|Schleswig-Holstein|Thuringia'),
 ...rows('JP','47 prefectures','prefecture','https://ndlsearch.ndl.go.jp/en/rnavi/politics/440739','Hokkaido|Aomori|Iwate|Miyagi|Akita|Yamagata|Fukushima|Ibaraki|Tochigi|Gunma|Saitama|Chiba|Tokyo|Kanagawa|Niigata|Toyama|Ishikawa|Fukui|Yamanashi|Nagano|Gifu|Shizuoka|Aichi|Mie|Shiga|Kyoto|Osaka|Hyogo|Nara|Wakayama|Tottori|Shimane|Okayama|Hiroshima|Yamaguchi|Tokushima|Kagawa|Ehime|Kochi|Fukuoka|Saga|Nagasaki|Kumamoto|Oita|Miyazaki|Kagoshima|Okinawa'),
 ...rows('IE','26 historic geographic counties','historic geographic county','https://www.cso.ie/en/methods/classifications/csodatastandardsandclassifications/csostatisticalclassifications/csocountyandnutsregionsclassification/','Carlow|Cavan|Clare|Cork|Donegal|Dublin|Galway|Kerry|Kildare|Kilkenny|Laois|Leitrim|Limerick|Longford|Louth|Mayo|Meath|Monaghan|Offaly|Roscommon|Sligo|Tipperary|Waterford|Westmeath|Wexford|Wicklow'),
 ...rows('GB','4 constituent countries','constituent country','https://www.ons.gov.uk/census/2011census/2011ukcensuses/ukcensusesfrequentlyaskedquestions','England|Scotland|Wales|Northern Ireland'),
 ...rows('FR','13 metropolitan regions','metropolitan region','https://www.insee.fr/fr/metadonnees/definition/c1696','Auvergne-Rhône-Alpes|Bourgogne-Franche-Comté|Brittany|Centre-Val de Loire|Corsica|Grand Est|Hauts-de-France|Île-de-France|Normandy|Nouvelle-Aquitaine|Occitanie|Pays de la Loire|Provence-Alpes-Côte d’Azur'),
 ...rows('FR','5 overseas regions','overseas region','https://www.insee.fr/fr/metadonnees/definition/c1696','Guadeloupe|Martinique|French Guiana|Réunion|Mayotte'),
 ...rows('PH','18 administrative regions','administrative region','https://psa.gov.ph/classification/psgc/regions','National Capital Region (Metro Manila)|Cordillera Administrative Region|Ilocos Region|Cagayan Valley|Central Luzon|CALABARZON|MIMAROPA|Bicol Region|Western Visayas|Central Visayas|Eastern Visayas|Negros Island Region|Zamboanga Peninsula|Northern Mindanao|Davao Region|SOCCSKSARGEN|Caraga|Bangsamoro Autonomous Region in Muslim Mindanao'),
 ...rows('PH','selected provinces','province','https://psa.gov.ph/classification/psgc','Cebu|Palawan'),
 ...rows('AU','6 states','state','https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-4-july-2026-june-2031/main-structure-and-greater-capital-city-statistical-areas/australia-and-stateterritory','New South Wales|Victoria|Queensland|South Australia|Western Australia|Tasmania'),
 ...rows('AU','2 main territories','territory','https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-4-july-2026-june-2031/main-structure-and-greater-capital-city-statistical-areas/australia-and-stateterritory','Northern Territory|Australian Capital Territory'),
 ...rows('AU','4 other ASGS territories','territory','https://www.abs.gov.au/census/guide-census-data/geography/census-geography-glossary','Jervis Bay Territory|Christmas Island|Cocos (Keeling) Islands|Norfolk Island'),
 ...rows('ZA','9 provinces','province','https://www.gov.za/about-sa/south-africas-provinces','Eastern Cape|Free State|Gauteng|KwaZulu-Natal|Limpopo|Mpumalanga|Northern Cape|North West|Western Cape'),
 // Retain original cross-country practice examples. These are selected named
 // regions, not purported complete national administrative inventories.
 ...rows('ES','selected communities','autonomous community','https://www.iso.org/iso-3166-country-codes.html','Catalonia|Andalusia'),
 ...rows('IT','selected regions','region','https://www.iso.org/iso-3166-country-codes.html','Tuscany|Sicily'),
 ...rows('MX','selected states','state','https://www.iso.org/iso-3166-country-codes.html','Jalisco|Yucatán'),
 ...rows('BR','selected states','state','https://www.iso.org/iso-3166-country-codes.html','São Paulo|Bahia'),
 ...rows('AR','selected provinces','province','https://www.iso.org/iso-3166-country-codes.html','Buenos Aires'),
 ...rows('KR','selected provinces','province','https://www.iso.org/iso-3166-country-codes.html','Gyeonggi'),
 ...rows('IN','selected states','state','https://www.iso.org/iso-3166-country-codes.html','Kerala|Gujarat'),
 ...rows('KE','selected counties','county','https://www.iso.org/iso-3166-country-codes.html','Nairobi'),
 ...rows('GH','selected regions','region','https://www.iso.org/iso-3166-country-codes.html','Ashanti'),
 ...rows('NG','selected states','state','https://www.iso.org/iso-3166-country-codes.html','Lagos'),
 ...rows('TR','selected provinces','province','https://www.iso.org/iso-3166-country-codes.html','Istanbul'),
 ...rows('TH','selected provinces','province','https://www.iso.org/iso-3166-country-codes.html','Chiang Mai'),
 ...rows('MA','selected regions','region','https://www.iso.org/iso-3166-country-codes.html','Marrakesh-Safi'),
 ...rows('NZ','selected regions','region','https://www.iso.org/iso-3166-country-codes.html','Auckland'),
 ...rows('PK','selected provinces','province','https://www.iso.org/iso-3166-country-codes.html','Sindh'),
 ...rows('CN','selected provinces','province','https://www.iso.org/iso-3166-country-codes.html','Fujian|Hebei'),
];
