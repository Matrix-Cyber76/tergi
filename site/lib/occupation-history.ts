/** Sourced local timeline, reviewed 2026-11-22. Dates retain source precision; ongoing processes are labelled. */
type Copy = {ka: string; en: string};
type Source = {label: Copy; url: string};
export type HistoryEntry = {id: string; dateTime: string; date: Copy; title: Copy; text: Copy; sources: Source[]};
// Source metadata is retained for editorial verification and is not displayed to visitors.
export const occupationHistory: HistoryEntry[] = [
  {
    "id": "kartli-kakheti",
    "dateTime": "1801",
    "date": {
      "ka": "1801 წელი",
      "en": "1801"
    },
    "title": {
      "ka": "ქართლ-კახეთის ანექსია",
      "en": "Annexation of Kartli-Kakheti"
    },
    "text": {
      "ka": "რუსეთის იმპერიამ ქართლ-კახეთის სამეფო გააუქმა და შეიერთა. ამას საქართველოს სხვა სამეფოებისა და სამთავროების ეტაპობრივი დაპყრობა და მათი დამოუკიდებლობის გაუქმება მოჰყვა.",
      "en": "The Russian Empire abolished and annexed the Kingdom of Kartli-Kakheti. The gradual conquest of Georgia’s other kingdoms and principalities and the abolition of their independence followed."
    },
    "sources": [
      {
        "label": {
          "ka": "საქართველოს ეროვნული არქივი",
          "en": "National Archives of Georgia"
        },
        "url": "https://archive.gov.ge/ge/news/saqartvelo-imeretis-sinodis-kantoris-fondis-mimoxilva"
      },
      {
        "label": {
          "ka": "ქუთაისის სამეცნიერო ბიბლიოთეკის წელიწდეული, 2013",
          "en": "Annual of Kutaisi Scientific Library, 2013"
        },
        "url": "https://yearbook.openjournals.ge/index.php/kly/article/download/3245/3467/4832"
      }
    ]
  },
  {
    "id": "imereti",
    "dateTime": "1810",
    "date": {
      "ka": "1810 წელი",
      "en": "1810"
    },
    "title": {
      "ka": "იმერეთის სამეფოს გაუქმება",
      "en": "Abolition of the Kingdom of Imereti"
    },
    "text": {
      "ka": "რუსეთის იმპერიამ იმერეთის სამეფოც გააუქმა და შეიერთა. საქართველოს ტერიტორიაზე რუსული იმპერიული მმართველობა გაფართოვდა.",
      "en": "The Russian Empire also abolished and annexed the Kingdom of Imereti. Russian imperial rule expanded across Georgian territory."
    },
    "sources": [
      {
        "label": {
          "ka": "საქართველოს ეროვნული არქივი",
          "en": "National Archives of Georgia"
        },
        "url": "https://archive.gov.ge/ge/news/saqartvelo-imeretis-sinodis-kantoris-fondis-mimoxilva"
      },
      {
        "label": {
          "ka": "ქუთაისის სამეცნიერო ბიბლიოთეკის წელიწდეული, 2013",
          "en": "Annual of Kutaisi Scientific Library, 2013"
        },
        "url": "https://yearbook.openjournals.ge/index.php/kly/article/download/3245/3467/4832"
      }
    ]
  },
  {
    "id": "autocephaly-1811",
    "dateTime": "1811",
    "date": {
      "ka": "1811 წელი",
      "en": "1811"
    },
    "title": {
      "ka": "საქართველოს ეკლესიის ავტოკეფალიის გაუქმება",
      "en": "Abolition of the Georgian Church’s autocephaly"
    },
    "text": {
      "ka": "რუსეთის იმპერიულმა ხელისუფლებამ საქართველოს ეკლესიის ავტოკეფალია გააუქმა. დამოუკიდებელი საეკლესიო მმართველობა რუსეთის სინოდს დაქვემდებარებულმა საეგზარქოსომ ჩაანაცვლა.",
      "en": "The Russian imperial authorities abolished the Georgian Church’s autocephaly. Independent church governance was replaced by an exarchate subordinate to the Russian Synod."
    },
    "sources": [
      {
        "label": {
          "ka": "საქართველოს პარლამენტის ეროვნული ბიბლიოთეკა — ავტოკეფალია",
          "en": "National Parliamentary Library of Georgia — Autocephaly"
        },
        "url": "https://www.nplg.gov.ge/wikidict/index.php/ავტოკეფალია"
      }
    ]
  },
  {
    "id": "republic-1918",
    "dateTime": "1918-05-26",
    "date": {
      "ka": "26 მაისი, 1918",
      "en": "26 May 1918"
    },
    "title": {
      "ka": "დემოკრატიული რესპუბლიკის გამოცხადება",
      "en": "Proclamation of the Democratic Republic"
    },
    "text": {
      "ka": "გამოცხადდა საქართველოს დემოკრატიული რესპუბლიკა. ქვეყანამ დამოუკიდებელი სახელმწიფოებრიობა აღადგინა.",
      "en": "The Democratic Republic of Georgia was proclaimed. The country restored its independent statehood."
    },
    "sources": [
      {
        "label": {
          "ka": "დამოუკიდებლობის აღდგენის აქტი — მაცნე",
          "en": "Act of Restoration of Independence — Matsne"
        },
        "url": "https://new.matsne.gov.ge/ka/document/download/32362/0/en/pdf"
      }
    ]
  },
  {
    "id": "soviet-occupation",
    "dateTime": "1921-02",
    "date": {
      "ka": "თებერვალი–მარტი, 1921",
      "en": "February–March 1921"
    },
    "title": {
      "ka": "საბჭოთა ოკუპაცია",
      "en": "Soviet occupation"
    },
    "text": {
      "ka": "საბჭოთა რუსეთის წითელი არმია საქართველოში შეიჭრა და დამოუკიდებელი რესპუბლიკა დაიპყრო. 25 თებერვალს საბჭოთა ჯარმა თბილისი დაიკავა. საქართველოს დამოუკიდებლობის აღდგენის აქტი ამ მოვლენებს ოკუპაციად და შემდგომ ფაქტობრივ ანექსიად აფასებს. საბჭოთა კავშირში საქართველოს გაერთიანება ნებაყოფლობითი არ ყოფილა.",
      "en": "Soviet Russia’s Red Army invaded Georgia and conquered the independent republic. Soviet troops took Tbilisi on 25 February. Georgia’s Act of Restoration of Independence describes these events as occupation followed by de facto annexation. Georgia did not join the Soviet Union voluntarily."
    },
    "sources": [
      {
        "label": {
          "ka": "დამოუკიდებლობის აღდგენის აქტი — მაცნე",
          "en": "Act of Restoration of Independence — Matsne"
        },
        "url": "https://new.matsne.gov.ge/ka/document/download/32362/0/en/pdf"
      }
    ]
  },
  {
    "id": "great-terror",
    "dateTime": "1937",
    "date": {
      "ka": "1937–1938 წლები",
      "en": "1937–1938"
    },
    "title": {
      "ka": "დიდი ტერორი: დახვრეტა და გადასახლება",
      "en": "The Great Terror: executions and exile"
    },
    "text": {
      "ka": "სტალინურმა საბჭოთა რეჟიმმა საქართველოში მასობრივი დაპატიმრებები, წამება, დახვრეტა და გადასახლება განახორციელა. გავრცელებული მონაცემებით, 1937–1938 წლებში რეპრესიები 29 051 ადამიანს შეეხო: 14 372 დახვრიტეს, 14 679 კი გადაასახლეს. ტერორის მსხვერპლი სხვადასხვა პროფესიისა და სოციალური ფენის ადამიანები გახდნენ.\n\nდახვრეტილთა შორის იყვნენ მწერალი მიხეილ ჯავახიშვილი, პოეტი ტიციან ტაბიძე, რეჟისორი სანდრო ახმეტელი და მხატვარი დიმიტრი შევარდნაძე. რეპრესიები მათ ოჯახებსაც შეეხო. მსახიობ თამარ წულუკიძეს, სანდრო ახმეტელის მეუღლეს, ათწლიანი გადასახლება მიუსაჯეს.\n\nათასობით ოჯახმა დაკარგა ახლობელი, სახლი და საარსებო საშუალება. საბჭოთა რეპრესიები არც 1937 წელს დაწყებულა და არც 1938 წელს დასრულებულა.",
      "en": "The Stalinist Soviet regime carried out mass arrests, torture, executions and exile in Georgia. Widely cited figures record 29,051 people repressed in 1937–1938: 14,372 executed and 14,679 exiled. The victims came from many professions and walks of life.\n\nThose executed included writer Mikheil Javakhishvili, poet Titsian Tabidze, theatre director Sandro Akhmeteli and artist Dimitri Shevardnadze. Their families also faced repression. Actress Tamar Tsulukidze, Akhmeteli’s wife, was sentenced to ten years of exile.\n\nThousands of families lost loved ones, homes and livelihoods. Soviet repression neither began in 1937 nor ended in 1938."
    },
    "sources": [
      {
        "label": {
          "ka": "საქართველოს ეროვნული არქივი: რეპრესიები საქართველოში",
          "en": "National Archives of Georgia: Repressions in Georgia"
        },
        "url": "https://archive.gov.ge/ge/2017-1/represiebi-sakartveloshi-1"
      },
      {
        "label": {
          "ka": "ბათუმის შოთა რუსთაველის სახელმწიფო უნივერსიტეტი: საბჭოთა რეპრესიები აჭარაში",
          "en": "Batumi Shota Rustaveli State University: Soviet Repressions in Adjara"
        },
        "url": "https://bsu.edu.ge/text_files/ge_file_16146_1.pdf"
      },
      {
        "label": {
          "ka": "საქართველოს შოთა რუსთაველის თეატრისა და კინოს სახელმწიფო უნივერსიტეტი: 2023 წლის კონფერენცია",
          "en": "Shota Rustaveli Theatre and Film Georgia State University: 2023 Conference"
        },
        "url": "https://www.old.tafu.edu.ge/files/pdf/conf/XVI_art/16%20th%20Conference%202023%20Abstracts.pdf"
      }
    ]
  },
  {
    "id": "world-war-two",
    "dateTime": "1939",
    "date": {
      "ka": "1939–1945 წლები",
      "en": "1939–1945"
    },
    "title": {
      "ka": "მეორე მსოფლიო ომი და საქართველოს დანაკარგები",
      "en": "World War II and Georgia’s losses"
    },
    "text": {
      "ka": "მეორე მსოფლიო ომი 1939 წელს დაიწყო. 1941 წლის 22 ივნისს ნაცისტური გერმანია საბჭოთა კავშირს დაესხა თავს. ამ დროს საქართველო საბჭოთა მმართველობის ქვეშ იყო.\n\nფართოდ გავრცელებული შეფასებით, საქართველოდან ომში დაახლოებით 700 000 ადამიანი მონაწილეობდა. 300 000-ზე მეტი ცოცხალი ვერ დაბრუნდა. ეს რიცხვი დაღუპულებსა და უგზო-უკვლოდ დაკარგულებს ერთად მოიცავს. მონაცემები საქართველოდან წასულ ადამიანებს ეხება და მხოლოდ ეთნიკური ქართველების რაოდენობას არ აღნიშნავს.\n\nგადარჩენილთა ნაწილი მძიმე ჭრილობებითა და ჯანმრთელობის ხანგრძლივი დაზიანებით დაბრუნდა. დაჭრილთა, შეზღუდული შესაძლებლობის მქონე ადამიანთა და უგზო-უკვლოდ დაკარგულთა ცალ-ცალკე რაოდენობები დაზუსტებას საჭიროებს. ამ კატეგორიების სანდოდ გამიჯნული სრული მონაცემები ამ ეტაპზე არ გვაქვს.",
      "en": "World War II began in 1939. On 22 June 1941, Nazi Germany invaded the Soviet Union. Georgia was under Soviet rule at the time.\n\nA widely cited estimate puts the number of participants from Georgia at around 700,000. More than 300,000 did not return alive. This figure combines those killed and those missing. It refers to people from Georgia, rather than ethnic Georgians alone.\n\nSome survivors returned with severe wounds and lasting health impairments. Separate totals for the wounded, people left with disabilities and those missing still require verification. We do not yet have complete, reliably separated figures for these categories."
    },
    "sources": [
      {
        "label": {
          "ka": "ვეტერანების საქმეთა სახელმწიფო სამსახური, 2021",
          "en": "State Service of Veterans Affairs, 2021"
        },
        "url": "https://veterans.gov.ge/6473/"
      },
      {
        "label": {
          "ka": "ქართული ენციკლოპედია: მეორე მსოფლიო ომი და საქართველო",
          "en": "Georgian Encyclopedia: World War II and Georgia"
        },
        "url": "https://georgianencyclopedia.ge/ka/form/30899"
      }
    ]
  },
  {
    "id": "april-1989",
    "dateTime": "1989-04-09",
    "date": {
      "ka": "9 აპრილი, 1989",
      "en": "9 April 1989"
    },
    "title": {
      "ka": "მშვიდობიანი დემონსტრაციის სისხლიანი დარბევა",
      "en": "Bloody crackdown on a peaceful demonstration"
    },
    "text": {
      "ka": "საბჭოთა არმიამ თბილისში საქართველოს დამოუკიდებლობის მოთხოვნით გამართული მშვიდობიანი დემონსტრაცია დაარბია. დაიღუპა 21 ადამიანი. ასობით ადამიანი დაშავდა ან მომწამვლელი ნივთიერებებით მოიწამლა.",
      "en": "The Soviet army violently dispersed a peaceful demonstration in Tbilisi calling for Georgia’s independence. Twenty-one people were killed. Hundreds were injured or poisoned by toxic substances."
    },
    "sources": [
      {
        "label": {
          "ka": "საქართველოს ეროვნული ბიბლიოთეკა — 9 აპრილი",
          "en": "National Library of Georgia — 9 April"
        },
        "url": "https://dspace.nplg.gov.ge/handle/1234/93637"
      },
      {
        "label": {
          "ka": "საქართველოს კონსტიტუცია, მუხლი 1",
          "en": "Constitution of Georgia, Article 1"
        },
        "url": "https://constcourt.ge/constc/public/en/court/legislation/constitution-text"
      },
      {
        "label": {
          "ka": "საქართველოს ეროვნული ბიბლიოთეკა — 9 აპრილი",
          "en": "National Library of Georgia — 9 April"
        },
        "url": "https://dspace.nplg.gov.ge/handle/1234/93636"
      }
    ]
  },
  {
    "id": "tskhinvali-war",
    "dateTime": "1991",
    "date": {
      "ka": "1991–1992 წლები",
      "en": "1991–1992"
    },
    "title": {
      "ka": "ომი ცხინვალის რეგიონში",
      "en": "War in the Tskhinvali region"
    },
    "text": {
      "ka": "ცხინვალის რეგიონში ქართულ ძალებსა და ოსურ სეპარატისტულ შეიარაღებულ ჯგუფებს შორის ომი მიმდინარეობდა. კონფლიქტში რუსეთის სამხედრო ჩარევა უმეტესად სეპარატისტების მხარდაჭერას ემსახურებოდა. ბრძოლებს მოჰყვა მსხვერპლი, დასახლებების განადგურება და როგორც ქართველების, ისე ოსების იძულებითი გადაადგილება.",
      "en": "War took place in the Tskhinvali region between Georgian forces and Ossetian separatist armed groups. Russian military involvement in the conflict was predominantly in support of the separatists. Fighting caused deaths, the destruction of settlements and the forced displacement of both Georgians and Ossetians."
    },
    "sources": [
      {
        "label": {
          "ka": "გაერო — UNOMIG-ის ისტორია",
          "en": "UN — UNOMIG background"
        },
        "url": "https://peacekeeping.un.org/sites/default/files/past/unomig/background.html"
      },
      {
        "label": {
          "ka": "ეუთოს ლისაბონის დეკლარაცია, 1996, პუნქტი 20",
          "en": "OSCE Lisbon Declaration, 1996, paragraph 20"
        },
        "url": "https://smr.gov.ge/uploads/prev/__1adc1e83.pdf"
      },
      {
        "label": {
          "ka": "ადამიანის უფლებათა ევროპული სასამართლო — ისტორიული მასალები, 2023",
          "en": "European Court of Human Rights — historical material, 2023"
        },
        "url": "https://hudoc.echr.coe.int/?i=001-223361"
      },
      {
        "label": {
          "ka": "გაერო — სოჭის შეთანხმება, 24 ივნისი 1992",
          "en": "UN — Sochi agreement, 24 June 1992"
        },
        "url": "https://peacemaker.un.org/sites/default/files/document/files/2024/05/ge20ru920624agreemenonprinciplesofsettlementgeorgianossetianconflict.pdf"
      },
      {
        "label": {
          "ka": "Human Rights Watch, 2009",
          "en": "Human Rights Watch, 2009"
        },
        "url": "https://www.hrw.org/reports/georgia0109webwcover.pdf"
      }
    ]
  },
  {
    "id": "referendum-1991",
    "dateTime": "1991-03-31",
    "date": {
      "ka": "31 მარტი, 1991",
      "en": "31 March 1991"
    },
    "title": {
      "ka": "დამოუკიდებლობის რეფერენდუმი",
      "en": "Independence referendum"
    },
    "text": {
      "ka": "საქართველოში ჩატარდა რეფერენდუმი სახელმწიფოებრივი დამოუკიდებლობის აღდგენის შესახებ. მოსახლეობამ მხარი დაუჭირა დამოუკიდებლობის აღდგენას 1918 წლის 26 მაისის აქტის საფუძველზე.",
      "en": "Georgia held a referendum on restoring state independence. The population supported restoring independence on the basis of the Act of 26 May 1918."
    },
    "sources": [
      {
        "label": {
          "ka": "საქართველოს ეროვნული ბიბლიოთეკა — 9 აპრილი",
          "en": "National Library of Georgia — 9 April"
        },
        "url": "https://dspace.nplg.gov.ge/handle/1234/93637"
      },
      {
        "label": {
          "ka": "საქართველოს კონსტიტუცია, მუხლი 1",
          "en": "Constitution of Georgia, Article 1"
        },
        "url": "https://constcourt.ge/constc/public/en/court/legislation/constitution-text"
      }
    ]
  },
  {
    "id": "restored-independence",
    "dateTime": "1991-04-09",
    "date": {
      "ka": "9 აპრილი, 1991",
      "en": "9 April 1991"
    },
    "title": {
      "ka": "დამოუკიდებლობის აღდგენა",
      "en": "Restoration of independence"
    },
    "text": {
      "ka": "რეფერენდუმის შედეგებზე დაყრდნობით საქართველოს უზენაესმა საბჭომ სახელმწიფოებრივი დამოუკიდებლობის აღდგენა გამოაცხადა.",
      "en": "Following the referendum, Georgia’s Supreme Council proclaimed the restoration of state independence."
    },
    "sources": [
      {
        "label": {
          "ka": "დამოუკიდებლობის აღდგენის აქტი — მაცნე",
          "en": "Act of Restoration of Independence — Matsne"
        },
        "url": "https://new.matsne.gov.ge/ka/document/download/32362/0/en/pdf"
      }
    ]
  },
  {
    "id": "abkhazia-war",
    "dateTime": "1992",
    "date": {
      "ka": "1992–1993 წლები",
      "en": "1992–1993"
    },
    "title": {
      "ka": "ომი აფხაზეთში",
      "en": "War in Abkhazia"
    },
    "text": {
      "ka": "აფხაზეთის ომს მოჰყვა მძიმე მსხვერპლი, დასახლებების განადგურება და მოსახლეობის, უმთავრესად ეთნიკური ქართველების, მასობრივი იძულებითი გადაადგილება.\n\nრუსეთის სამხედრო ძალები აფხაზურ სეპარატისტულ ძალებს შეიარაღებითა და სხვა სამხედრო დახმარებით უჭერდნენ მხარს. დოკუმენტირებულია რუსეთის ავიაციის მიერ სოხუმის დაბომბვა და რუსეთის სამხედროების უშუალო მონაწილეობა საბრძოლო მოქმედებებში.",
      "en": "The war in Abkhazia caused severe loss of life, the destruction of settlements and mass forced displacement, predominantly of ethnic Georgians.\n\nRussian military forces supported Abkhaz separatist forces with weapons and other military assistance. Russian air attacks on Sukhumi and direct participation by Russian military personnel in hostilities are documented."
    },
    "sources": [
      {
        "label": {
          "ka": "გაერო — UNOMIG-ის ისტორია",
          "en": "UN — UNOMIG background"
        },
        "url": "https://peacekeeping.un.org/sites/default/files/past/unomig/background.html"
      },
      {
        "label": {
          "ka": "ეუთოს ლისაბონის დეკლარაცია, 1996, პუნქტი 20",
          "en": "OSCE Lisbon Declaration, 1996, paragraph 20"
        },
        "url": "https://smr.gov.ge/uploads/prev/__1adc1e83.pdf"
      },
      {
        "label": {
          "ka": "ადამიანის უფლებათა ევროპული სასამართლო — ისტორიული მასალები, 2023",
          "en": "European Court of Human Rights — historical material, 2023"
        },
        "url": "https://hudoc.echr.coe.int/?i=001-223361"
      },
      {
        "label": {
          "ka": "გაერო — სოჭის შეთანხმება, 24 ივნისი 1992",
          "en": "UN — Sochi agreement, 24 June 1992"
        },
        "url": "https://peacemaker.un.org/sites/default/files/document/files/2024/05/ge20ru920624agreemenonprinciplesofsettlementgeorgianossetianconflict.pdf"
      },
      {
        "label": {
          "ka": "Human Rights Watch, 1995",
          "en": "Human Rights Watch, 1995"
        },
        "url": "https://www.hrw.org/reports/1995/Georgia2.htm"
      }
    ]
  },
  {
    "id": "lisbon-1996",
    "dateTime": "1996",
    "date": {
      "ka": "1996 წელი",
      "en": "1996"
    },
    "title": {
      "ka": "ეუთოს ლისაბონის დეკლარაცია",
      "en": "OSCE Lisbon Declaration"
    },
    "text": {
      "ka": "ეუთომ დაგმო აფხაზეთში ეთნიკური წმენდა, რომელსაც მოჰყვა მასობრივი ნგრევა და უმთავრესად ქართველი მოსახლეობის ძალადობრივი გაძევება. ორგანიზაციამ დაადასტურა საქართველოს სუვერენიტეტისა და ტერიტორიული მთლიანობის მხარდაჭერა.",
      "en": "The OSCE condemned ethnic cleansing in Abkhazia resulting in mass destruction and the forcible expulsion of a predominantly Georgian population. It reaffirmed support for Georgia’s sovereignty and territorial integrity."
    },
    "sources": [
      {
        "label": {
          "ka": "გაერო — UNOMIG-ის ისტორია",
          "en": "UN — UNOMIG background"
        },
        "url": "https://peacekeeping.un.org/sites/default/files/past/unomig/background.html"
      },
      {
        "label": {
          "ka": "ეუთოს ლისაბონის დეკლარაცია, 1996, პუნქტი 20",
          "en": "OSCE Lisbon Declaration, 1996, paragraph 20"
        },
        "url": "https://smr.gov.ge/uploads/prev/__1adc1e83.pdf"
      },
      {
        "label": {
          "ka": "ადამიანის უფლებათა ევროპული სასამართლო — ისტორიული მასალები, 2023",
          "en": "European Court of Human Rights — historical material, 2023"
        },
        "url": "https://hudoc.echr.coe.int/?i=001-223361"
      },
      {
        "label": {
          "ka": "გაერო — სოჭის შეთანხმება, 24 ივნისი 1992",
          "en": "UN — Sochi agreement, 24 June 1992"
        },
        "url": "https://peacemaker.un.org/sites/default/files/document/files/2024/05/ge20ru920624agreemenonprinciplesofsettlementgeorgianossetianconflict.pdf"
      }
    ]
  },
  {
    "id": "war-of-2008",
    "dateTime": "2008-08",
    "date": {
      "ka": "აგვისტო, 2008",
      "en": "August 2008"
    },
    "title": {
      "ka": "რუსეთ–საქართველოს ომი",
      "en": "Russia–Georgia war"
    },
    "text": {
      "ka": "რუსეთის შეიარაღებული ძალები საქართველოში შემოიჭრნენ. რუსეთის ავიაცია და არტილერია სამიზნეებს ცხინვალის რეგიონშიც და მის ფარგლებს გარეთაც უტევდა. ომს მოჰყვა ადამიანების დაღუპვა, დასახლებების განადგურება და მოსახლეობის ახალი იძულებითი გადაადგილება.\n\nომის შემდეგ რუსეთმა აფხაზეთი და ცხინვალის რეგიონი დამოუკიდებელ სახელმწიფოებად აღიარა და იქ სამხედრო ბაზები განალაგა. საქართველოს ტერიტორიების ოკუპაცია გაგრძელდა.",
      "en": "Russian armed forces invaded Georgia. Russian aircraft and artillery attacked targets both in the Tskhinvali region and beyond it. The war caused deaths, the destruction of settlements and further forced displacement.\n\nAfter the war, Russia recognised Abkhazia and the Tskhinvali region as independent states and established military bases there. The occupation of Georgian territories continued."
    },
    "sources": [
      {
        "label": {
          "ka": "სასამართლო — საქართველო რუსეთის წინააღმდეგ (II), 2021",
          "en": "Court — Georgia v. Russia (II), 2021"
        },
        "url": "https://hudoc.echr.coe.int/?i=002-13102"
      },
      {
        "label": {
          "ka": "Human Rights Watch, 2009",
          "en": "Human Rights Watch, 2009"
        },
        "url": "https://www.hrw.org/reports/georgia0109_brochure_web.pdf"
      }
    ]
  },
  {
    "id": "borderisation",
    "dateTime": "2008",
    "date": {
      "ka": "2008 წლის შემდეგ",
      "en": "After 2008"
    },
    "title": {
      "ka": "„ბორდერიზაცია“ და მცოცავი ოკუპაცია",
      "en": "“Borderisation” and creeping occupation"
    },
    "text": {
      "ka": "რუსეთის სამხედრო და უსაფრთხოების ძალები, ადგილობრივ დე ფაქტო სტრუქტურებთან ერთად, საოკუპაციო გამყოფ ხაზებზე აღმართავენ ღობეებს, მავთულხლართებსა და სხვა ბარიერებს. იზღუდება გადაადგილება და გრძელდება ადამიანების უკანონო დაკავება.\n\nმოსახლეობას ეზღუდება წვდომა საკუთარ სახლებზე, მიწებზე, სასაფლაოებსა და ოჯახის წევრებზე. ეს გამყოფი ხაზები საერთაშორისო საზღვრები არ არის და საქართველოს საერთაშორისოდ აღიარებულ საზღვრებს არ ცვლის.",
      "en": "Russian military and security forces, together with local de facto structures, erect fences, barbed wire and other barriers along the occupation dividing lines. Freedom of movement is restricted and unlawful detentions continue.\n\nResidents face restrictions on access to their homes, land, cemeteries and family members. These dividing lines are not international borders and do not change Georgia’s internationally recognised boundaries."
    },
    "sources": [
      {
        "label": {
          "ka": "სასამართლო — საქართველო რუსეთის წინააღმდეგ (IV), 2024",
          "en": "Court — Georgia v. Russia (IV), 2024"
        },
        "url": "https://hudoc.echr.coe.int/?i=002-14297"
      }
    ]
  },
  {
    "id": "court-2021",
    "dateTime": "2021-01-21",
    "date": {
      "ka": "21 იანვარი, 2021",
      "en": "21 January 2021"
    },
    "title": {
      "ka": "სასამართლოს გადაწყვეტილება რუსეთის ეფექტურ კონტროლზე",
      "en": "Court judgment on Russia’s effective control"
    },
    "text": {
      "ka": "საქმეზე „საქართველო რუსეთის წინააღმდეგ (II)“ ადამიანის უფლებათა ევროპულმა სასამართლომ დაადგინა, რომ 2008 წლის აქტიური საომარი მოქმედებების დასრულების შემდეგ რუსეთი აფხაზეთსა და ცხინვალის რეგიონზე ეფექტურ კონტროლს ახორციელებდა. სასამართლომ რუსეთს პასუხისმგებლობა დააკისრა ადამიანის უფლებების არაერთ დარღვევაზე.",
      "en": "In Georgia v. Russia (II), the European Court of Human Rights found that Russia exercised effective control over Abkhazia and the Tskhinvali region after active hostilities ended in 2008. The Court held Russia responsible for numerous human-rights violations."
    },
    "sources": [
      {
        "label": {
          "ka": "სასამართლო — საქართველო რუსეთის წინააღმდეგ (II), 2021",
          "en": "Court — Georgia v. Russia (II), 2021"
        },
        "url": "https://hudoc.echr.coe.int/?i=002-13102"
      },
      {
        "label": {
          "ka": "ადამიანის უფლებათა ევროპული სასამართლო, 2021",
          "en": "European Court of Human Rights, 2021"
        },
        "url": "https://hudoc.echr.coe.int/?i=001-207757"
      }
    ]
  },
  {
    "id": "court-2024",
    "dateTime": "2024-04-09",
    "date": {
      "ka": "9 აპრილი, 2024",
      "en": "9 April 2024"
    },
    "title": {
      "ka": "სასამართლოს გადაწყვეტილება „ბორდერიზაციაზე“",
      "en": "Court judgment on “borderisation”"
    },
    "text": {
      "ka": "საქმეზე „საქართველო რუსეთის წინააღმდეგ (IV)“ ადამიანის უფლებათა ევროპულმა სასამართლომ დაადგინა რუსეთის მიერ ადამიანის უფლებების სისტემური დარღვევები. მათ შორისაა უკანონო დაკავება, არასათანადო მოპყრობა, გადაადგილების შეზღუდვა და ქართულ ენაზე განათლების მიღების უფლების დარღვევა.",
      "en": "In Georgia v. Russia (IV), the European Court of Human Rights found systematic human-rights violations by Russia. These included unlawful detention, ill-treatment, restrictions on movement and denial of the right to education in Georgian."
    },
    "sources": [
      {
        "label": {
          "ka": "სასამართლო — საქართველო რუსეთის წინააღმდეგ (IV), 2024",
          "en": "Court — Georgia v. Russia (IV), 2024"
        },
        "url": "https://hudoc.echr.coe.int/?i=002-14297"
      }
    ]
  },
  {
    "id": "today",
    "dateTime": "2026-11-18",
    "date": {
      "ka": "18 ნოემბერი, 2026",
      "en": "18 November 2026"
    },
    "title": {
      "ka": "საქართველოს ტერიტორიული მთლიანობის მხარდაჭერა",
      "en": "Support for Georgia’s territorial integrity"
    },
    "text": {
      "ka": "ევროკავშირმა კიდევ ერთხელ დაადასტურა საქართველოს სუვერენიტეტისა და ტერიტორიული მთლიანობის მხარდაჭერა. მან დაგმო რუსეთის უკანონო სამხედრო ყოფნა, ოკუპირებული რეგიონების დამოუკიდებელ სახელმწიფოებად აღიარება და „ბორდერიზაცია“.\n\nევროკავშირი მოითხოვს რუსეთის ჯარების გაყვანას, ცეცხლის შეწყვეტის ვალდებულებების შესრულებასა და დევნილთა უსაფრთხო და ღირსეული დაბრუნების უზრუნველყოფას.",
      "en": "The European Union reaffirmed its support for Georgia’s sovereignty and territorial integrity. It condemned Russia’s illegal military presence, its recognition of the occupied regions as independent states and “borderisation”.\n\nThe EU calls for the withdrawal of Russian troops, fulfilment of ceasefire obligations and conditions for the safe and dignified return of displaced people."
    },
    "sources": [
      {
        "label": {
          "ka": "ევროკავშირის განცხადება, 18 ნოემბერი 2026",
          "en": "EU statement, 18 November 2026"
        },
        "url": "https://www.eeas.europa.eu/delegations/council-europe/eu-statement-secretary-generals-34th-consolidated-report-conflict-georgia_en"
      }
    ]
  }
];
export const occupationOverviewSource = "https://mfa.gov.ge/en/news/188582-saqartvelos-suverenuli-teritoriis-otsi-protsenti-dghemde-okupirebulia-da-ruseti-kvlav-agrdzelebs-ara";
