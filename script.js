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
const osaAikainenTyyppi = document.getElementById('osaAikainenTyyppi');
const osaAikainenViikkoRyhmä = document.getElementById('osaAikainenViikkoRyhmä');
const osaAikainenKkRyhmä = document.getElementById('osaAikainenKkRyhmä');
const tarvittaessaRyhmä = document.getElementById('tarvittaessaRyhmä');
const tyossaoloOhje = document.getElementById('tyossaoloOhje');

function muuttaaTyypinKenttiä() {
    osaAikainenRyhmä.hidden = tyypin.value !== 'osa-aikainen';
    tarvittaessaRyhmä.hidden = tyypin.value !== 'tarvittaessa';
    muuttaaOsaAikaisenKenttiä();
    tyossaoloOhje.textContent = tyypin.value === 'tarvittaessa'
        ? '4 mom.: tarvittaessa työhön tulevalle huomioidaan työ, TTK-sairauspoissaolo tai tilapäinen hoitovapaa arkipyhää edeltävänä tai seuraavana työpäivänä.'
        : 'Jos työssä on vain toisena päivänä, poissaolon toisena päivänä tulee johtua 172 § 2 mom. 2 kohdassa mainitusta tai siihen verrattavasta syystä. Poissaolo molempina päivinä voi täyttää ehdon, jos se johtuu vuosilomasta tai muusta palkallisesta työvapaasta.';
}

function muuttaaOsaAikaisenKenttiä() {
    const vaihteleva = osaAikainenTyyppi.value === 'vaihteleva';
    osaAikainenViikkoRyhmä.hidden = tyypin.value !== 'osa-aikainen' || vaihteleva;
    osaAikainenKkRyhmä.hidden = tyypin.value !== 'osa-aikainen' || !vaihteleva;
}

tyypin.addEventListener('change', muuttaaTyypinKenttiä);
osaAikainenTyyppi.addEventListener('change', muuttaaOsaAikaisenKenttiä);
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

function palautaLäheisetTyöpäivät(paiva) {
    const päivä = päivämääräPaikallisena(paiva);
    const arkipyhäNimi = haeArkipyhä(paiva);
    if (!arkipyhäNimi) return null;

    let edeltävä = new Date(päivä);
    do {
        edeltävä.setDate(edeltävä.getDate() - 1);
    } while (edeltävä.getDay() === 0 || edeltävä.getDay() === 6 ||
        haeArkipyhä(edeltävä.toISOString().slice(0, 10)));

    let seuraava = new Date(päivä);
    do {
        seuraava.setDate(seuraava.getDate() + 1);
    } while (seuraava.getDay() === 0 || seuraava.getDay() === 6 ||
        haeArkipyhä(seuraava.toISOString().slice(0, 10)));

    return {
        edeltävä: edeltävä.toISOString().slice(0, 10),
        seuraava: seuraava.toISOString().slice(0, 10)
    };
}

function muotoilePäivä(paiva) {
    const [vuosi, kuukausi, päivä] = paiva.split('-');
    return `${päivä}.${kuukausi}.${vuosi}`;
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

    if (!arkipyhäNimi) {
        html += '<p class="huom">Valittu päivä ei ole KirVES-TES 172 §:n arkipyhä vuonna 2025–2027.</p>';
        tulos.innerHTML = html;
        tulos.classList.add('näkyvissä');
        return;
    }

    const läheisetTyöpäivät = palautaLäheisetTyöpäivät(paiva);
    html += `<p><strong>Läheiset työpäivät:</strong> ${muotoilePäivä(läheisetTyöpäivät.edeltävä)} ja ${muotoilePäivä(läheisetTyöpäivät.seuraava)}</p>`;
    html += `<p><strong>👤 Keskituntiansio:</strong> ${palkka.toFixed(2)} €/h</p>`;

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
        } else if (työssaolo === 'poissa-sairaus') {
            oikeus = true;
            peruste = '2 mom. 2 kohta / TTK-sairauspoissaolo: poissaolon tulee olla sopimuksessa hyväksytty poissaolosyy.';
        } else if (työssaolo === 'poissa-hoitovapaa') {
            oikeus = true;
            peruste = '2 mom. 2 kohta / tilapäinen hoitovapaa: poissaolon tulee olla sopimuksessa hyväksytty poissaolosyy.';
        } else {
            peruste = 'Ei 172 § 2 momentin arkipyhäkorvauksen työssäoloedellytystä.';
        }
    } else if (tyypin.value === 'osa-aikainen') {
        if (työssaolo === 'molemmat' || työssaolo === 'edeltava' ||
            työssaolo === 'seuraava' || työssaolo === 'poissa-molemmat-palkallinen' ||
            työssaolo === 'poissa-sairaus' || työssaolo === 'poissa-hoitovapaa') {

            if (osaAikainenTyyppi.value === 'kiintea') {
                const viikkoaika = parseFloat(document.getElementById('viikkoaika').value);
                if (!Number.isFinite(viikkoaika) || viikkoaika < 0) {
                    html += '<p class="huom">Anna osa-aikaisen kiinteä säännöllinen viikkotyöaika.</p>';
                    tulos.innerHTML = html;
                    tulos.classList.add('näkyvissä');
                    return;
                }
                korvaustunnit = viikkoaika / 5;
                peruste = `3 mom.: kiinteä viikkotyöaika ${viikkoaika.toFixed(2)} h jaetaan viidellä; korvausaika ${korvaustunnit.toFixed(2)} h. 2 mom. työssäoloehto täyttyy valitun tilanteen mukaan.`;
            } else {
                const kolmenKuukaudenTunnit = parseFloat(document.getElementById('osaAikainenKolmenKuukaudenTunnit').value);
                if (!Number.isFinite(kolmenKuukaudenTunnit) || kolmenKuukaudenTunnit < 0) {
                    html += '<p class="huom">Anna vaihtelevan työajan työtunnit yhteensä kolmelta täyltä kalenterikuukaudelta.</p>';
                    tulos.innerHTML = html;
                    tulos.classList.add('näkyvissä');
                    return;
                }
                const keskimääräinenViikkotyöaika = kolmenKuukaudenTunnit / 13;
                korvaustunnit = keskimääräinenViikkotyöaika / 5;
                peruste = `3 mom.: kolmelta kuukaudelta ${kolmenKuukaudenTunnit.toFixed(2)} h, keskimääräinen viikkotyöaika ${keskimääräinenViikkotyöaika.toFixed(2)} h jaetaan viidellä; korvausaika ${korvaustunnit.toFixed(2)} h. 2 mom. työssäoloehto täyttyy valitun tilanteen mukaan.`;
            }
            oikeus = true;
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

        if (työssaolo === 'molemmat' || työssaolo === 'edeltava' || työssaolo === 'seuraava' ||
            työssaolo === 'poissa-sairaus' || työssaolo === 'poissa-hoitovapaa') {
            const viikkotyöaika = kolmenKuukaudenTunnit / 13;
            const kerroin = viikkotyöaika / 38.25;
            oikeus = true;
            korvaustunnit = 7.65 * kerroin;
            const poissaoloPeruste = työssaolo === 'poissa-sairaus'
                ? 'TTK-sairauspoissaolo'
                : työssaolo === 'poissa-hoitovapaa'
                    ? 'tilapäinen hoitovapaa'
                    : 'työ';
            peruste = `4 mom.: ${poissaoloPeruste} huomioidaan arkipyhää edeltävänä tai seuraavana työpäivänä; 3 kuukauden keskimääräinen viikkotyöaika ${viikkotyöaika.toFixed(2)} h, kerroin ${kerroin.toFixed(4)}.`;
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

