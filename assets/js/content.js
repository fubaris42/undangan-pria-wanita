/* ==========================================================================
   EDIT THIS FILE FIRST.
   Names, parents, dates, venues, addresses, map links, contact person and
   gift details all live here. The page binds to these values on load, so
   changing them here updates the site without touching HTML.
   (Search engines and no-JS visitors see the fallback copy in src/index.html.)
   ========================================================================== */
(function () {
  "use strict";

  window.Invitation = window.Invitation || {};

  var groom = {
    short: "Tri Widiyanto",
    full: "Tri Widiyanto",
    parents: "Putra ketiga dari Bapak H. Diyanto dan Ibu Hj. Saini",
    address: "Pesayangan/Cemeti, Penanggungan, Wanayasa, Banjarnegara"
  };
  var bride = {
    short: "Tri Widiyaningsih",
    full: "Tri Widiyaningsih",
    parents: "Putri ketiga dari Bapak H. Misdi Mujianto dan Ibu Hj. Partiah",
    address: "Pesayangan, Penanggungan, Wanayasa, Banjarnegara"
  };

  window.Invitation.config = {
    audio: {
      videoId: "Xn4IdApc2CY", // Ya Sakan Al-Nafs Wa Ma'manaha, Dr. Mohamed Maghawry
      startVolume: 55,
      fadeMs: 1500
    },

    /* Guest name is read from the link query param: ?kepada=Nama%20Tamu
       (also accepts ?to=, ?nama= or ?untuk=). Falls back to a generic
       greeting when the link has no guest name. */
    guest: {
      fallback: "Bapak/Ibu/Saudara/i"
    },

    /* Arabic copy is written without harakat. The display accent uses
       Al-Diwani Al-Majd; the readable lines use Samt 7017. */
    arabic: {
      invitation: "دعوة زفاف",
      barakah: "بارك الله لكما وبارك عليكما وجمع بينكما في خير"
    },

    couple: {
      groom: groom,
      bride: bride,
      dateLabel: "Rabu Pon, 6 Januari 2027",
      dateNumeric: "06.01.2027",
      dateISO: "2027-01-06",
      city: "Banjarnegara",
      lede: "Dengan nama Allah, kami mengundang Anda menyaksikan janji suci kami.",
      title: "Tri Widiyanto & Tri Widiyaningsih, Undangan Pernikahan 6 Januari 2027",
      metaDescription: "Undangan pernikahan Tri Widiyanto dan Tri Widiyaningsih. Akad nikah Rabu Pon, 6 Januari 2027; syukuran 3–5 Januari 2027 di Pesayangan, Penanggungan, Wanayasa, Banjarnegara."
    },

    /* Shown at the bottom of the invitation */
    mapsUrl: "https://maps.app.goo.gl/eJQ1yq5PYL1cX8Qx6?g_st=aw",
    mapsLabel: "Pesayangan, Penanggungan, Wanayasa, Banjarnegara",
    contact: {
      name: "Tri Widi",
      phone: "+62 857-1296-8113",
      whatsappUrl: "https://wa.me/6285712968113"
    },
    gift: {
      bank: "BRI",
      accountNumber: "0004 0103 0557 532",
      accountNumberRaw: "0004010305577532",
      accountName: "TRI WIDIYANINGSIH"
    },
    credit: "Otong",

    events: {
      akad: {
        label: "Akad nikah",
        title: "Akad Nikah Tri Widiyanto & Tri Widiyaningsih",
        timeLabel: "Rabu Pon, 6 Januari 2027",
        venue: "Kediaman Bpk. H. Misdi Mujianto",
        address: "Pesayangan, Penanggungan, Wanayasa, Banjarnegara",
        hosts: "Bersama Ibu Hj. Partiah dan keluarga besar",
        /* All-day event: start is the date itself, end is exclusive (next day). */
        allDay: true,
        start: "2027-01-06",
        end: "2027-01-07",
        /* Used for the Google Maps embed and the "Petunjuk arah" link. */
        mapQuery: "-7.1911431, 109.8053737",
        directionsUrl: "https://maps.app.goo.gl/eJQ1yq5PYL1cX8Qx6?g_st=aw",
        filename: "akad-tri-widiyanto-tri-widiyaningsih-20270106.ics",
        uid: "akad-20270106@undangan.local",
        description: "Akad nikah Tri Widiyanto dan Tri Widiyaningsih. Mohon doa restu."
      },
      syukuran: {
        label: "Syukuran",
        title: "Syukuran Pernikahan Tri Widiyanto & Tri Widiyaningsih",
        timeLabel: "Minggu–Selasa, 3–5 Januari 2027",
        venue: "Kediaman Bpk. H. Misdi Mujianto",
        address: "Pesayangan, Penanggungan, Wanayasa, Banjarnegara",
        hosts: "Bersama Ibu Hj. Partiah dan keluarga besar",
        allDay: true,
        start: "2027-01-03",
        end: "2027-01-06",
        mapQuery: "-7.1911431, 109.8053737",
        directionsUrl: "https://maps.app.goo.gl/eJQ1yq5PYL1cX8Qx6?g_st=aw",
        filename: "syukuran-tri-widiyanto-tri-widiyaningsih-20270103.ics",
        uid: "syukuran-20270103@undangan.local",
        description: "Syukuran pernikahan Tri Widiyanto dan Tri Widiyaningsih bersama Bpk. H. Misdi Mujianto, Ibu Hj. Partiah, dan keluarga besar. Mohon doa restu."
      }
    }
  };

  /* Friendly alias for quick edits from the console or other scripts. */
  window.siteConfig = window.Invitation.config;
})();
