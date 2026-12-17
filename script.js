const kiinteätArkipyhät = {
    '2025-04-18': 'Pitkäperjantai',
    '2025-04-21': 'Toinen pääsiäispäivä',
    '2025-05-29': 'Helatorstai',
    '2025-06-20': 'Juhannusaatto',
    '2026-04-03': 'Pitkäperjantai',
    '2026-04-06': 'Toinen pääsiäispäivä',
    '2026-05-14': 'Helatorstai',
    '2026-06-19': 'Juhannusaatto',
    '2027-03-26': 'Pitkäperjantai',
    '2027-03-29': 'Toinen pääsiäispäivä',
    '2027-05-06': 'Helatorstai',
    '2027-06-25': 'Juhannusaatto'
};

const liikkuvatArkipyhät = {
    '2025-01-01': 'Uudenvuodenpäivä',
    '2025-01-06': 'Loppiainen',
    '2025-05-01': 'Vappu',
    '2025-11-06': 'Itsenäisyyspäivä',
    '2025-12-24': 'Jouluaatto',
    '2025-12-25': 'Joulupäivä',
    '2025-12-26': 'Tapaninpäivä',
    '2026-01-01': 'Uudenvuodenpäivä',
    '2026-01-06': 'Loppiainen',
    '2026-05-01': 'Vappu',
    '2026-12-06': 'Itsenäisyyspäivä',
    '2026-12-24': 'Jouluaatto',
    '2026-12-25': 'Joulupäivä',
    '2026-12-26': 'Tapaninpäivä',
    '2027-01-01': 'Uudenvuodenpäivä',
    '2027-01-06': 'Loppiainen',
    '2027-05-01': 'Vappu',
    '2027-12-06': 'Itsenäisyyspäivä',
    '2027-12-24': 'Jouluaatto',
    '2027-12-25': 'Joulupäivä',
    '2027-12-26': 'Tapaninpäivä'
};

const laskin = document.getElementById('laskin');
const tulos = document.getElementById('tulos');
const tyypin = document.getElementById('tyypin');
const osaAikainenRyhmä = document.getElementById('osaAikainenRyhmä');
const tarvittaessaRyhmä = document.getElementById('tarvittaessaRyhmä');
const tyossaoloOhje = document.getElementById('tyossaoloOhje');

function muuttaaTyypinKenttiä() {
    osaAikainenRyhmä.hidden = tyypin.value !== 'osa-aikainen';
    tarvittaessaRyhmä.hidden = tyypin.value !== 'tarvittaessa';
    tyossaoloOhje.textContent = tyypin.value === 'tarvittaessa'
        ? '4 mom.: tarvittaessa työhön tulevalle korvaus maksetaan, jos hän on ollut työssä arkipyhää edeltävänä tai seuraavana työpäivänä.'
        : 'Jos työssä on vain toisena päivänä, poissaolon toisena päivänä tulee johtua 172 § 2 mom. 2 kohdassa mainitusta tai siihen verrattavasta syystä. Poissaolo molempina päivinä voi täyttää ehdon, jos se johtuu vuosilomasta tai muusta palkallisesta työvapaasta.';
}

tyypin.addEventListener('change', muuttaaTyypinKenttiä);
muuttaaTyypinKenttiä();

function päivämääräPaikallisena(paiva) {
    return new Date(`${paiva}T12:00:00`);
}

function haeArkipyhä(paiva) {
    if (kiinteätArkipyhät[paiva]) {
        return kiinteätArkipyhät[paiva];
    }

    const päivä = päivämääräPaikallisena(paiva);
    if (liikkuvatArkipyhät[paiva] &&
        päivä.getDay() >= 1 && päivä.getDay() <= 5) {
        return liikkuvatArkipyhät[paiva];
    }

    return null;
}

laskin.addEventListener('submit', function(e) {
    e.preventDefault();

    const palkka = parseFloat(document.getElementById('palkka').value);
    const paiva = document.getElementById('paiva').value;
    const työssaolo = document.getElementById('tyossaolo').value;
    const päivä = päivämääräPaikallisena(paiva);
    const arkipyhäNimi = haeArkipyhä(paiva);

    if (!Number.isFinite(palkka) || palkka < 0 || Number.isNaN(päivä.getTime())) {
        tulos.innerHTML = '<p class="huom">Tarkista keskituntiansio ja päivämäärä.</p>';
        tulos.classList.add('näkyvissä');
        return;
    }

    let html = '';
    html += `<p><strong>📅 Päivä:</strong> ${paiva}${arkipyhäNimi ? ` — ${arkipyhäNimi}` : ''}</p>`;
    html += `<p><strong>👤 Keskituntiansio:</strong> ${palkka.toFixed(2)} €/h</p>`;

    if (!arkipyhäNimi) {
        html += '<p class="huom">Valittu päivä ei ole KirVES-TES 172 §:n arkipyhä vuonna 2025–2027.</p>';
        tulos.innerHTML = html;
        tulos.classList.add('näkyvissä');
        return;
    }

    let oikeus = false;
    let peruste = '';
    let korvaustunnit = 7.65;

    if (tyypin.value === 'tavallinen') {
        if (työssaolo === 'molemmat') {
            oikeus = true;
            peruste = '2 mom. 1 kohta: työssä molempina läheisinä työpäivinä.';
        } else if (työssaolo === 'edeltava' || työssaolo === 'seuraava') {
            oikeus = true;
            const työpäivä = työssaolo === 'edeltava' ? 'edeltävänä' : 'seuraavana';
            peruste = `2 mom. 2 kohta: työssä vain arkipyhää ${työpäivä} työpäivänä. Poissaolon toisena työpäivänä tulee johtua kohdassa mainitusta tai siihen verrattavasta syystä.`;
        } else if (työssaolo === 'poissa-molemmat-palkallinen') {
            oikeus = true;
            peruste = '2 mom. 3 kohta: poissaolo molempina päivinä vuosiloman tai muun palkallisen työvapaan vuoksi.';
        } else {
            peruste = 'Ei 172 § 2 momentin arkipyhäkorvauksen työssäoloedellytystä.';
        }
    } else if (tyypin.value === 'osa-aikainen') {
        const viikkoaika = parseFloat(document.getElementById('viikkoaika').value);

        if (!Number.isFinite(viikkoaika) || viikkoaika < 0) {
            html += '<p class="huom">Anna osa-aikaisen keskimääräinen säännöllinen viikkotyöaika.</p>';
            tulos.innerHTML = html;
            tulos.classList.add('näkyvissä');
            return;
        }

        if (työssaolo === 'molemmat' || työssaolo === 'edeltava' ||
            työssaolo === 'seuraava' || työssaolo === 'poissa-molemmat-palkallinen') {
            oikeus = true;
            korvaustunnit = Math.min(38.25, viikkoaika) / 5;
            peruste = '3 mom.: korvaus on keskimääräinen säännöllinen viikkotyöaika jaettuna viidellä; 2 mom. työssäoloehto täyttyy valitun tilanteen mukaan.';
        } else {
            peruste = 'Ei 172 § 2 momentin arkipyhäkorvauksen työssäoloedellytystä.';
        }
    } else if (tyypin.value === 'tarvittaessa') {
        const kolmenKuukaudenTunnit = parseFloat(document.getElementById('kolmenKuukaudenTunnit').value);

        if (!Number.isFinite(kolmenKuukaudenTunnit) || kolmenKuukaudenTunnit < 0) {
            html += '<p class="huom">Anna kolmen edellisen kalenterikuukauden työaika yhteensä.</p>';
            tulos.innerHTML = html;
            tulos.classList.add('näkyvissä');
            return;
        }

        if (työssaolo === 'molemmat' || työssaolo === 'edeltava' || työssaolo === 'seuraava') {
            const viikkotyöaika = kolmenKuukaudenTunnit / 13;
            const kerroin = viikkotyöaika / 38.25;
            oikeus = true;
            korvaustunnit = 7.65 * kerroin;
            peruste = `4 mom.: työtä on tehty arkipyhää edeltävänä tai seuraavana työpäivänä; 3 kuukauden keskimääräinen viikkotyöaika ${viikkotyöaika.toFixed(2)} h, kerroin ${kerroin.toFixed(4)}.`;
        } else {
            peruste = 'Ei 172 § 4 momentin arkipyhäkorvauksen työssäoloedellytystä.';
        }
    }

    html += `<p><strong>Peruste:</strong> ${peruste}</p>`;
    html += '<hr style="margin: 15px 0; border: none; border-top: 1px solid #ddd;">';

    if (oikeus) {
        const korvaus = korvaustunnit * palkka;
        const tunnit = Math.floor(korvaustunnit);
        const minuutit = Math.round((korvaustunnit - tunnit) * 60);
        html += `<p><strong>172 § Arkipyhäkorvaus:</strong> <span class="summa">${korvaus.toFixed(2)} €</span></p>`;
        html += `<p><strong>Laskennallinen korvausaika:</strong> ${tunnit} t ${minuutit} min</p>`;
    } else {
        html += '<p><strong>172 § Arkipyhäkorvaus:</strong> 0,00 €</p>';
    }

    tulos.innerHTML = html;
    tulos.classList.add('näkyvissä');
});
