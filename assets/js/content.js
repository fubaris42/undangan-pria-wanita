/* ==========================================================================
   EDIT THIS FILE FIRST.
   Names, parents, dates, venues, addresses, map searches, the nasheed video
   and the seeded guest prayers all live here. The page binds to these values
   on load, so changing them here updates the site without touching HTML.
   (Search engines and no-JS visitors see the fallback copy in src/index.html.)
   ========================================================================== */
(function () {
  "use strict";

  window.Invitation = window.Invitation || {};

  var groom = {
    short: "Raka",
    full: "Raka Dhiyaulhaq",
    parents: "Putra dari Bapak H. Ahmad Suryadi dan Ibu Hj. Siti Marwah"
  };
  var bride = {
    short: "Salma",
    full: "Salma Nur Aisyah",
    parents: "Putri dari Bapak dr. Hilman Fauzan dan Ibu Ratna Dewi"
  };

  window.Invitation.config = {
    /* Leave empty to store prayers on this device only. Set a POST endpoint
       that accepts JSON { name, attendance, message, id } to send them remotely. */
    rsvpEndpoint: "",
    storageKey: "sakan-wishes-v1",

    audio: {
      videoId: "Xn4IdApc2CY", // Ya Sakan Al-Nafs Wa Ma'manaha, Dr. Mohamed Maghawry
      startVolume: 55,
      fadeMs: 1500
    },

    /* Arabic copy is written without harakat. The display accent uses
       Al-Diwani Al-Majd; the readable lines use Samt 7017. */
    arabic: {
      invitation: "دعوة زفاف",
      doaTitle: "الدعاء",
      doaLine: "نسأل الله أن يجمع بينكما على خير",
      barakah: "بارك الله لكما وبارك عليكما وجمع بينكما في خير"
    },

    couple: {
      groom: groom,
      bride: bride,
      dateLabel: "Sabtu, 12 Juni 2027",
      dateNumeric: "12.06.2027",
      dateISO: "2027-06-12",
      city: "Jakarta Selatan",
      lede: "Dengan nama Allah, kami mengundang Anda menyaksikan janji suci kami.",
      title: "Raka & Salma, Undangan Pernikahan 12 Juni 2027",
      metaDescription: "Undangan pernikahan Raka Dhiyaulhaq dan Salma Nur Aisyah, Sabtu, 12 Juni 2027 di Jakarta Selatan. Akad, walimah, kalender, dan doa restu."
    },

    events: {
      akad: {
        label: "Akad nikah",
        title: "Akad Nikah Raka & Salma",
        timeLabel: "09.00 sampai 10.30 WIB",
        venue: "Masjid Agung Al-Azhar",
        address: "Jl. Sisingamangaraja, Kebayoran Baru, Jakarta Selatan",
        /* Local time with its UTC offset. Change date, hours and offset here. */
        start: "2027-06-12T09:00:00+07:00",
        end: "2027-06-12T10:30:00+07:00",
        /* Used for the Google Maps embed and the "Petunjuk arah" link. */
        mapQuery: "Masjid Agung Al-Azhar, Jl. Sisingamangaraja, Jakarta Selatan",
        alarmMinutes: 30,
        filename: "akad-raka-salma-20270612.ics",
        uid: "akad-raka-salma-20270612@undangan.local",
        description: "Akad nikah Raka Dhiyaulhaq dan Salma Nur Aisyah. Mohon doa restu."
      },
      walimah: {
        label: "Walimah",
        title: "Walimah Raka & Salma",
        timeLabel: "11.00 sampai 14.00 WIB",
        venue: "Balai Kartini",
        address: "Jl. Gatot Subroto, Jakarta Selatan",
        start: "2027-06-12T11:00:00+07:00",
        end: "2027-06-12T14:00:00+07:00",
        mapQuery: "Balai Kartini, Jl. Gatot Subroto, Jakarta Selatan",
        alarmMinutes: 60,
        filename: "walimah-raka-salma-20270612.ics",
        uid: "walimah-raka-salma-20270612@undangan.local",
        description: "Walimatul ursy Raka Dhiyaulhaq dan Salma Nur Aisyah. Mohon doa restu."
      }
    },

    /* Seeded prayers shown in the Doa Restu stream. Replace with real messages
       once guests start sending them; new local prayers are added above these. */
    wishes: [
      {
        name: "Keluarga Suryadi",
        message: "Semoga rumah tangga kalian menjadi tempat paling tenang untuk pulang.",
        attendance: "Hadir"
      },
      {
        name: "Nadia & Fikri",
        message: "Tumbuh bersama dalam doa, saling menjaga dalam sabar.",
        attendance: "Hadir"
      },
      {
        name: "Rahmat Hidayat",
        message: "Barakallahu lakuma wa baraka ‘alaikuma wa jama‘a bainakuma fi khair.",
        attendance: "Hadir"
      },
      {
        name: "Sekar & Bima",
        message: "Cinta yang tenang, rumah yang penuh cahaya.",
        attendance: "Belum pasti"
      }
    ]
  };

  /* Friendly alias for quick edits from the console or other scripts. */
  window.siteConfig = window.Invitation.config;
})();
