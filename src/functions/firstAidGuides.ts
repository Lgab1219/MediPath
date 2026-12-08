
import type { LucideIcon } from 'lucide-react-native';
import {
  Activity,
  Droplet,
  Flame,
  Wind,
  Heart,
  AlertTriangle,
} from 'lucide-react-native';

export type GuideSection = {
  heading: string;
  items: string[];
};

export type FirstAidGuide = {
  id: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  tone: 'red' | 'teal';
  sections: GuideSection[];
};

export type FilipinoGuideContent = {
  title: string;
  subtitle: string;
  sections: GuideSection[];
};

// ENGLISH FIRST AID GUIDES
export const FIRST_AID_GUIDES: FirstAidGuide[] = [
  {
    id: 'bleeding',
    title: 'Severe Bleeding',
    subtitle: 'Deep cuts and heavy bleeding',
    icon: Droplet,
    tone: 'red',
    sections: [
      {
        heading: 'What to do',
        items: [
          'Protect yourself. Use gloves or a plastic bag if available.',
          'Press directly on the wound with a clean cloth, gauze, or a gloved hand. Keep firm, steady pressure.',
          'Do not remove the pad. If blood soaks through, add more layers on top and keep pressing.',
          'Raise the injured limb above heart level if there is no suspected broken bone.',
          'Bandage firmly over the pad once bleeding slows. Check that fingers or toes stay warm and pink.',
          'Lay the person down and keep them warm. Watch for pale, clammy skin or drowsiness.',
        ],
      },
      {
        heading: 'Avoid',
        items: [
          'Do not remove an object stuck in the wound. Pad around it instead.',
          'Do not wash out a deep, heavily bleeding wound.',
          'Do not use a tourniquet unless it is life-threatening limb bleeding that direct pressure cannot control, and only if you know how.',
        ],
      },
      {
        heading: 'Call emergency services if…',
        items: [
          'Bleeding is spurting, heavy, or does not slow after 10 minutes of pressure.',
          'The wound is deep, on the chest, abdomen, or head, or caused by a bite or puncture.',
          'The person feels faint, confused, or shows signs of shock.',
        ],
      },
    ],
  },
  {
    id: 'burns',
    title: 'Burns and Scalds',
    subtitle: 'Heat, hot liquid, or steam burns',
    icon: Flame,
    tone: 'teal',
    sections: [
      {
        heading: 'What to do',
        items: [
          'Move away from the source of heat. Remove rings, watches, or tight clothing near the burn before it swells.',
          'Cool the burn under cool running water for 20 minutes.',
          'Do not remove clothing that is stuck to the skin.',
          'Cover loosely with cling film laid lengthwise, not wrapped around, or a clean, non-fluffy cloth.',
          'Keep the person warm apart from the burn. Give small sips of water if they are alert.',
          'Pain relief such as paracetamol may be used following the package directions.',
        ],
      },
      {
        heading: 'Avoid',
        items: [
          'Do not use ice or ice-cold water.',
          'Do not apply butter, oil, toothpaste, or home remedies.',
          'Do not pop blisters or peel off loose skin.',
        ],
      },
      {
        heading: 'Call emergency services if…',
        items: [
          'The burn is larger than the person’s palm, deep, white, charred, or leathery.',
          'It is on the face, hands, feet, genitals, a joint, or around the airway.',
          'It is a chemical or electrical burn, or the casualty is a baby, child, or older adult.',
          'The person has breathing trouble after inhaling smoke.',
        ],
      },
    ],
  },
  {
    id: 'cpr',
    title: 'CPR',
    subtitle: 'Unresponsive and not breathing normally',
    icon: Activity,
    tone: 'red',
    sections: [
      {
        heading: 'What to do',
        items: [
          'Check response. Tap their shoulders and shout. If there is no response and they are not breathing normally, shout for help.',
          'Call 911, or have someone call, and ask for an AED (automated external defibrillator).',
          'Lay the person on a firm, flat surface. Place the heel of one hand on the centre of the chest, on the lower half of the breastbone, and place the other hand on top.',
          'Push hard and fast: about 5–6 cm deep at 100–120 compressions per minute. Let the chest rise fully between pushes.',
          'Add breaths if trained: 30 compressions, then 2 rescue breaths. If untrained or unwilling, do hands-only CPR with continuous compressions.',
          'Use the AED as soon as it arrives. Switch it on and follow its voice prompts. Continue CPR until help takes over, the person starts breathing normally, or you cannot continue.',
        ],
      },
      {
        heading: 'Avoid',
        items: [
          'Do not stop to check for a pulse for more than 10 seconds.',
          'Do not give up early. Take turns every 2 minutes if others can help.',
          'Children and babies need modified depth and technique. Take a certified course.',
        ],
      },
      {
        heading: 'Call emergency services',
        items: [
          'Always call for an unresponsive person who is not breathing normally.',
        ],
      },
    ],
  },
  {
    id: 'choking',
    title: 'Choking',
    subtitle: 'Cannot breathe, cough, or speak',
    icon: Wind,
    tone: 'red',
    sections: [
      {
        heading: 'What to do',
        items: [
          'Ask, “Are you choking?” If they can cough, speak, or breathe, encourage them to keep coughing.',
          'If they cannot, lean them forward and give up to 5 sharp back blows with the heel of your hand between the shoulder blades.',
          'Then give 5 abdominal thrusts. Stand behind, make a fist just above the navel, grasp it with your other hand, and pull sharply inwards and upwards.',
          'Alternate 5 back blows and 5 abdominal thrusts until the object comes out or help arrives.',
          'Call 911 if the blockage is not cleared quickly.',
          'If they become unresponsive, lower them to the floor, call 911, and start CPR.',
        ],
      },
      {
        heading: 'Avoid',
        items: [
          'Do not slap the back while they are leaning backwards.',
          'Do not blindly sweep the mouth with your finger.',
          'Anyone who needed abdominal thrusts should be checked by a doctor afterwards.',
        ],
      },
      {
        heading: 'Call emergency services if…',
        items: [
          'The person cannot breathe, cough, or speak, or turns blue.',
          'The blockage is not cleared after several rounds.',
          'The person becomes unresponsive.',
          'Babies under 1 year need a different method: back blows and chest thrusts, not abdominal thrusts.',
        ],
      },
    ],
  },
  {
    id: 'nosebleed',
    title: 'Nosebleed',
    subtitle: 'Bleeding from one or both nostrils',
    icon: Heart,
    tone: 'teal',
    sections: [
      {
        heading: 'What to do',
        items: [
          'Sit upright and lean forward slightly.',
          'Pinch the soft part of the nose, below the bony bridge, firmly with your thumb and finger.',
          'Breathe through the mouth and hold for 10–15 minutes without letting go to check.',
          'Spit out any blood into a tissue or bowl rather than swallowing it.',
          'Rest afterwards. Avoid blowing or picking the nose, hot drinks, and strenuous activity for several hours.',
        ],
      },
      {
        heading: 'Avoid',
        items: [
          'Do not tilt the head back.',
          'Do not lie flat.',
          'Do not stuff tissue deeply into the nostril.',
        ],
      },
      {
        heading: 'Call emergency services if…',
        items: [
          'Bleeding continues after 20–30 minutes of proper pressure.',
          'It follows a head injury or a heavy blow to the face.',
          'The person is on blood thinners, or feels dizzy or weak.',
        ],
      },
    ],
  },
  {
    id: 'sprains',
    title: 'Sprains and Strains',
    subtitle: 'Twisted joints and pulled muscles',
    icon: AlertTriangle,
    tone: 'teal',
    sections: [
      {
        heading: 'What to do',
        items: [
          'Rest. Stop the activity and avoid putting weight on the injury.',
          'Ice. Apply a cold pack wrapped in a cloth for 15–20 minutes, every 2–3 hours, for the first 48 hours.',
          'Compression. Wrap with an elastic bandage, snug but not tight.',
          'Elevation. Raise the injured part above heart level when resting.',
          'Pain relief such as paracetamol may be used following the package directions. Ask a pharmacist if you have other conditions.',
        ],
      },
      {
        heading: 'Avoid',
        items: [
          'Do not apply ice directly to bare skin.',
          'Do not keep walking or playing on the injury.',
          'Do not use heat in the first 48 hours.',
        ],
      },
      {
        heading: 'Call emergency services if…',
        items: [
          'The person cannot bear weight, or you suspect a fracture due to deformity, severe pain, or a snapping sound.',
          'The limb is numb, tingling, cold, or pale below the bandage.',
          'Swelling and pain are not improving after a few days.',
        ],
      },
    ],
  },
];

// FILIPINO FIRST AID GUIDES
export const FIRST_AID_GUIDES_FILIPINO: Record<
  string,
  FilipinoGuideContent
> = {
  bleeding: {
    title: 'Matinding pagdurugo',
    subtitle: 'Malalalim na hiwa at sugat na labis na dumudugo',
    sections: [
      {
        heading: 'Ano ang gagawin',
        items: [
          'Protektahan ang sarili. Magsuot ng guwantes o gumamit ng plastic bag kung mayroon.',
          'Diinan nang direkta ang sugat gamit ang malinis na tela, gasa o kamay na may guwantes. Panatilihin ang mahigpit at tuloy-tuloy na pagdiin.',
          'Huwag tanggalin ang nakatakip. Kung tumatagos ang dugo, dagdagan ng patong sa ibabaw at ipagpatuloy ang pagdiin.',
          'Itaas ang nasugatang braso o binti nang mas mataas sa puso kung walang hinihinalang bali ng buto.',
          'Benduhan nang mahigpit sa ibabaw ng takip kapag humina na ang pagdurugo. Tiyaking nananatiling mainit at kulay-rosas ang mga daliri sa kamay o paa.',
          'Ihiga ang tao at panatilihing mainit. Bantayan kung may maputla at malagkit na balat o labis na antok (mga senyales ng shock).',
        ],
      },
      {
        heading: 'Iwasan',
        items: [
          'Huwag tanggalin ang bagay na nakabaon sa sugat; lagyan na lang ng pad ang paligid nito.',
          'Huwag hugasan ang malalim at labis na dumudugong sugat.',
          'Huwag gumamit ng tourniquet maliban sa pagdurugo ng braso o binti na nagbabanta sa buhay at hindi makontrol ng direktang pagdiin, at kung marunong ka lamang gumamit nito.',
        ],
      },
      {
        heading: 'Tumawag sa serbisyong pang-emergency kung…',
        items: [
          'Bumubulwak o napakarami ang dugo, o hindi humihina pagkatapos ng 10 minutong pagdiin.',
          'Malalim ang sugat, nasa dibdib/tiyan/ulo, o mula sa kagat o tusok.',
          'Nahihilo na parang hihimatayin ang tao, nalilito, o may senyales ng shock.',
        ],
      },
    ],
  },

  burns: {
    title: 'Paso at pagkapaso ng mainit na likido',
    subtitle: 'Paso mula sa init, mainit na likido o singaw',
    sections: [
      {
        heading: 'Ano ang gagawin',
        items: [
          'Lumayo sa pinagmumulan ng init. Tanggalin ang mga singsing, relo o masisikip na damit malapit sa paso bago ito mamaga.',
          'Palamigin ang paso sa ilalim ng umaagos at malamig na tubig sa loob ng 20 minuto.',
          'Huwag tanggalin ang damit na dumikit sa balat.',
          'Takpan nang maluwag ng cling film (ilatag nang pahaba, huwag ibalot paikot) o malinis na tela na walang himulmol.',
          'Panatilihing mainit ang tao maliban sa bahaging napaso, at painumin ng kaunting tubig kung gising at alerto siya.',
          'Pampawala ng sakit tulad ng paracetamol ay maaaring inumin ayon sa tagubilin sa pakete.',
        ],
      },
      {
        heading: 'Iwasan',
        items: [
          'Huwag gumamit ng yelo o napakalamig na tubig (maaari nitong palalimin ang pinsala).',
          'Huwag maglagay ng mantikilya, mantika, toothpaste o gamot-bahay.',
          'Huwag pumutok ng paltos o balatan ang maluwag na balat.',
        ],
      },
      {
        heading: 'Tumawag sa serbisyong pang-emergency kung…',
        items: [
          'Mas malaki ang paso kaysa sa palad ng tao, malalim, maputi, nasunog, o matigas na parang balat.',
          'Nasa mukha, kamay, paa, ari o kasukasuan, o sa paligid ng daanan ng hangin.',
          'Ito ay paso mula sa kemikal o kuryente, o ang biktima ay sanggol, bata o matandang tao.',
          'Nahihirapang huminga ang tao matapos makalanghap ng usok.',
        ],
      },
    ],
  },

  cpr: {
    title: 'Walang malay at hindi humihinga: CPR',
    subtitle: 'Walang malay at hindi normal ang paghinga',
    sections: [
      {
        heading: 'Ano ang gagawin',
        items: [
          'Suriin ang tugon. Tapikin ang kanilang balikat at sumigaw. Kung walang tugon at hindi normal ang paghinga, sumigaw para humingi ng tulong.',
          'Tumawag sa 911 (o magpatawag sa iba) at humingi ng AED (automated defibrillator).',
          'Iposisyon ang mga kamay. Ihiga ang tao sa matigas at patag na ibabaw. Ilagay ang ibabang bahagi ng palad ng isang kamay sa gitna ng dibdib, sa ibabang kalahati ng breastbone, at ang kabilang kamay sa ibabaw.',
          'Diinan nang malakas at mabilis: mga 5–6 cm ang lalim sa 100–120 pagdiin kada minuto. Hayaang tumaas nang buo ang dibdib sa pagitan ng bawat diin.',
          'Magdagdag ng hinga kung sanay: 30 pagdiin, pagkatapos ay 2 rescue breath. Kung hindi sanay o ayaw gawin, magsagawa ng hands-only CPR (tuloy-tuloy na pagdiin).',
          'Gamitin ang AED sa sandaling dumating ito: buksan at sundin ang mga voice prompt nito. Ipagpatuloy ang CPR hanggang sa makuha ng tulong ang pangangalaga, magsimulang huminga nang normal ang tao, o hindi mo na kayang magpatuloy.',
        ],
      },
      {
        heading: 'Iwasan',
        items: [
          'Huwag huminto para kapain ang pulso nang higit sa 10 segundo.',
          'Huwag sumuko agad; magpalitan kada 2 minuto kung may ibang tutulong.',
          'Ang mga bata at sanggol ay nangangailangan ng binagong lalim at pamamaraan; kumuha ng sertipikadong kurso.',
        ],
      },
      {
        heading: 'Tumawag sa serbisyong pang-emergency kung…',
        items: [
          'Palagi: tumawag muna para sa sinumang walang malay na hindi normal ang paghinga.',
        ],
      },
    ],
  },

  choking: {
    title: 'Nabubulunan',
    subtitle: 'Hindi makahinga, makaubo o makapagsalita',
    sections: [
      {
        heading: 'Ano ang gagawin',
        items: [
          'Tanungin: “Nabubulunan ka ba?” Kung nakakaubo, nakapagsasalita o nakahihinga pa sila, himukin silang ipagpatuloy ang pag-ubo.',
          'Kung hindi nila kaya: ipayuko sila pasulong at bigyan ng hanggang 5 matitinding palo sa likod gamit ang ibabang bahagi ng palad mo, sa pagitan ng mga shoulder blade.',
          'Pagkatapos, 5 abdominal thrust. Tumayo sa likuran, gumawa ng kamao sa itaas lang ng pusod, hawakan ito ng kabilang kamay at hilahin nang malakas papasok at pataas.',
          'Salitan ang 5 palo sa likod at 5 abdominal thrust hanggang lumabas ang bagay o dumating ang tulong.',
          'Tumawag sa 911 kung hindi agad natanggal ang bara.',
          'Kung mawalan sila ng malay, dahan-dahan silang ihiga sa sahig, tumawag sa 911 at simulan ang CPR.',
        ],
      },
      {
        heading: 'Iwasan',
        items: [
          'Huwag paluin ang likod habang nakahilig sila paatras.',
          'Huwag basta-bastang kapain ng daliri ang loob ng bibig.',
          'Sinumang nangailangan ng abdominal thrust ay dapat ipasuri sa doktor pagkatapos.',
        ],
      },
      {
        heading: 'Tumawag sa serbisyong pang-emergency kung…',
        items: [
          'Hindi makahinga, makaubo o makapagsalita ang tao, o nagiging asul ang kulay.',
          'Hindi natanggal ang bara pagkatapos ng ilang ulit.',
          'Nawalan ng malay ang tao.',
          'Ang mga sanggol na wala pang 1 taong gulang ay nangangailangan ng ibang paraan (palo sa likod at chest thrust, walang abdominal thrust): alamin ito sa sertipikadong kurso.',
        ],
      },
    ],
  },

  nosebleed: {
    title: 'Pagdurugo ng ilong',
    subtitle: 'Pagdurugo mula sa isa o parehong butas ng ilong',
    sections: [
      {
        heading: 'Ano ang gagawin',
        items: [
          'Umupo nang tuwid at yumuko nang bahagya pasulong.',
          'Kurutin ang malambot na bahagi ng ilong (sa ibaba ng matigas na tulay ng ilong) nang mahigpit gamit ang hinlalaki at isang daliri.',
          'Huminga sa bibig at hawakan nang 10–15 minuto nang hindi binibitiwan para tingnan.',
          'Iluwa ang anumang dugo sa tissue o mangkok sa halip na lunukin ito.',
          'Magpahinga pagkatapos. Iwasan ang pagsinga o pagkalikot ng ilong, at iwasan ang mainit na inumin at mabigat na gawain sa loob ng ilang oras.',
        ],
      },
      {
        heading: 'Iwasan',
        items: [
          'Huwag itingala ang ulo.',
          'Huwag humiga nang patag.',
          'Huwag isiksik nang malalim ang tissue sa butas ng ilong.',
        ],
      },
      {
        heading: 'Tumawag sa serbisyong pang-emergency kung…',
        items: [
          'Patuloy ang pagdurugo pagkatapos ng 20–30 minuto ng tamang pagkurot.',
          'Nangyari ito pagkatapos ng pinsala sa ulo o malakas na tama sa mukha.',
          'Umiinom ang tao ng blood thinner, o nahihilo o nanghihina.',
        ],
      },
    ],
  },

  sprains: {
    title: 'Pilay at strain (R.I.C.E.)',
    subtitle: 'Napilay na bukung-bukong, pulso, tuhod at na-strain na kalamnan',
    sections: [
      {
        heading: 'Ano ang gagawin',
        items: [
          'Rest (Pahinga). Itigil ang aktibidad at iwasang ipatong ang bigat sa napinsalang bahagi.',
          'Ice (Yelo). Maglagay ng cold pack na nakabalot sa tela sa loob ng 15–20 minuto, kada 2–3 oras, sa unang 48 oras.',
          'Compression (Pagbalot). Balutin ng elastic bandage, sapat ang higpit ngunit hindi masikip.',
          'Elevation (Pagtaas). Itaas ang napinsalang bahagi nang mas mataas sa puso kapag nagpapahinga.',
          'Pampawala ng sakit tulad ng paracetamol ay maaaring inumin ayon sa tagubilin sa pakete. Magtanong sa parmasyutiko kung may iba kang kondisyon.',
        ],
      },
      {
        heading: 'Iwasan',
        items: [
          'Huwag maglagay ng yelo nang direkta sa hubad na balat.',
          'Huwag magpatuloy sa paglalakad o paglalaro sa napinsalang bahagi.',
          'Huwag gumamit ng init sa unang 48 oras.',
        ],
      },
      {
        heading: 'Tumawag sa serbisyong pang-emergency kung…',
        items: [
          'Hindi makatapak ang tao, o pinaghihinalaan mong may bali (nagbago ang hugis, matinding sakit, tunog na parang may nabali).',
          'Manhid, nangingimay, malamig o maputla ang bahagi sa ibaba ng benda.',
          'Hindi bumubuti ang pamamaga at sakit pagkatapos ng ilang araw.',
        ],
      },
    ],
  },
};
