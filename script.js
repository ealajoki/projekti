const csvTiedosto = document.getElementById('csvTiedosto');
const tulos = document.getElementById('tulos');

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

function muunnaLuku(arvo) {
    if (typeof arvo !== 'string') return Number(arvo);

    const puhdas = arvo.trim()
        .replace(/\u00a0/g, '')
        .replace(/\s/g, '')
        .replace('€', '')
        .replace(/\./g, (sisältö, indeksi, teksti) =>
            teksti.lastIndexOf(',') > indeksi ? '' : sisältö)
        .replace(',', '.');

    return Number(puhdas);
}

function jäsennäCsv(teksti) {
    const rivit = [];
    let rivi = [];
    let solu = '';
    let lainaus = false;
    let erotin = teksti.includes(';') ? ';' : ',';

    for (let i = 0; i < teksti.length; i++) {
        const merkki = teksti[i];
        if (merkki === '"') {
            if (lainaus && teksti[i + 1] === '"') {
                solu += '"';
                i++;
            } else {
                lainaus = !lainaus;
            }
        } else if (merkki === erotin && !lainaus) {
            rivi.push(solu.trim());
            solu = '';
        } else if ((merkki === '\n' || merkki === '\r') && !lainaus) {
            if (merkki === '\r' && teksti[i + 1] === '\n') i++;
            rivi.push(solu.trim());
            if (rivi.some(arvo => arvo !== '')) rivit.push(rivi);
            rivi = [];
            solu = '';
        } else {
            solu += merkki;
        }
    }

    rivi.push(solu.trim());
    if (rivi.some(arvo => arvo !== '')) rivit.push(rivi);
    return rivit;
}

function haeSarakkeet(otsikot) {
    const nimet = otsikot.map(otsikko =>
        otsikko.toLocaleLowerCase('fi-FI').replace(/\s/g, ''));

    const henkilö = nimet.findIndex(otsikko =>
        otsikko.includes('henkil') || otsikko.includes('henro') || otsikko.includes('nimi'));
    const tunnit = nimet.findIndex(otsikko =>
        otsikko.includes('tunti') || otsikko === 'määrä');
    const àHinta = nimet.findIndex(otsikko =>
        otsikko.includes('à-hinta') || otsikko.includes('yksikköhinta') ||
        otsikko.includes('hinta'));
    const yhteensä = nimet.findIndex(otsikko =>
        otsikko.includes('yhteensä') || otsikko.includes('summa'));

    return {
        henkilö: henkilö >= 0 ? henkilö : 0,
        tunnit: tunnit >= 0 ? tunnit : 1,
        àHinta: àHinta >= 0 ? àHinta : 2,
        yhteensä: yhteensä >= 0 ? yhteensä : 3
    };
}

function muotoile(arvo) {
    return arvo.toLocaleString('fi-FI', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function suojaaHtml(arvo) {
    return String(arvo)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

csvTiedosto.addEventListener('change', function() {
    const tiedosto = csvTiedosto.files[0];
    if (!tiedosto) return;

    const lukija = new FileReader();
    lukija.onload = function(event) {
        const teksti = event.target.result.replace(/^\uFEFF/, '');
        const rivit = jäsennäCsv(teksti);

        if (rivit.length === 0) {
            tulos.innerHTML = '<p class="huom">CSV-tiedosto on tyhjä.</p>';
            tulos.classList.add('näkyvissä');
            return;
        }

        const otsikkorivi = rivit[0].some(solu =>
            /henro|henkil|nimi|tunti|määrä|hinta|summa|yhteensä/i.test(solu));
        const sarakkeet = otsikkorivi
            ? haeSarakkeet(rivit[0])
            : { henkilö: 0, tunnit: 1, àHinta: 2, yhteensä: 3 };
        const datarivit = otsikkorivi ? rivit.slice(1) : rivit;

        let html = '<table class="korvaus-taulukko">';
        html += '<thead><tr><th>Henkilö</th><th>Tunnit</th><th>À-hinta</th><th>Yhteensä</th></tr></thead><tbody>';

        let kokonaisTunnit = 0;
        let kokonaisSumma = 0;
        let virheRivit = 0;

        datarivit.forEach((rivi, indeksi) => {
            const henkilö = rivi[sarakkeet.henkilö] || `Rivi ${indeksi + 1}`;
            const tunnit = muunnaLuku(rivi[sarakkeet.tunnit]);
            const àHinta = muunnaLuku(rivi[sarakkeet.àHinta]);
            const annettuSumma = sarakkeet.yhteensä < rivi.length
                ? muunnaLuku(rivi[sarakkeet.yhteensä])
                : NaN;
            const laskettuSumma = tunnit * àHinta;

            if (!Number.isFinite(tunnit) || !Number.isFinite(àHinta) ||
                tunnit < 0 || àHinta < 0) {
                virheRivit++;
            } else {
                kokonaisTunnit += tunnit;
                kokonaisSumma += laskettuSumma;
            }

            const summaOikein = !Number.isFinite(annettuSumma) ||
                Math.abs(annettuSumma - laskettuSumma) < 0.005;

            html += '<tr>';
            html += `<td>${suojaaHtml(henkilö)}</td>`;
            html += `<td>${Number.isFinite(tunnit) ? muotoile(tunnit) + ' h' : 'Virhe'}</td>`;
            html += `<td>${Number.isFinite(àHinta) ? muotoile(àHinta) + ' €' : 'Virhe'}</td>`;
            html += `<td>${Number.isFinite(laskettuSumma) ? '<strong>' + muotoile(laskettuSumma) + ' €</strong>' : 'Virhe'}${summaOikein ? '' : ' (ei täsmää)'}</td>`;
            html += '</tr>';
        });

        html += '</tbody><tfoot><tr>';
        html += '<td><strong>Yhteensä</strong></td>';
        html += `<td><strong>${muotoile(kokonaisTunnit)} h</strong></td>`;
        html += '<td></td>';
        html += `<td><strong>${muotoile(kokonaisSumma)} €</strong></td>`;
        html += '</tr></tfoot></table>';

        if (virheRivit > 0) {
            html += `<p class="huom">${virheRivit} riviä ei sisällä kelvollisia tunti- tai à-hintatietoja.</p>`;
        }

        tulos.innerHTML = html;
        tulos.classList.add('näkyvissä');
    };

    lukija.readAsText(tiedosto);
});

function haeArkipyhä(paiva) {
    if (kiinteätArkipyhät[paiva]) return kiinteätArkipyhät[paiva];
    const päivä = new Date(`${paiva}T12:00:00`);
    if (liikkuvatArkipyhät[paiva] && päivä.getDay() >= 1 && päivä.getDay() <= 5) {
        return liikkuvatArkipyhät[paiva];
    }
    return null;
}

function päivätäTyypinKenttiä() {
    const tyypin = document.getElementById('tyypin');
    document.getElementById('osaAikainenRyhmä').hidden = tyypin.value !== 'osa-aikainen';
    document.getElementById('tarvittaessaRyhmä').hidden = tyypin.value !== 'tarvittaessa';
}

document.getElementById('tyypin').addEventListener('change', päivätäTyypinKenttiä);
päivätäTyypinKenttiä();

document.getElementById('laskin').addEventListener('submit', function(event) {
    event.preventDefault();

    const palkka = parseFloat(document.getElementById('palkka').value);
    const paiva = document.getElementById('paiva').value;
    const tyyppi = document.getElementById('tyypin').value;
    const työssaolo = document.getElementById('tyossaolo').value;
    const tulosYksittainen = document.getElementById('tulosYksittainen');
    const arkipyhä = haeArkipyhä(paiva);

    if (!Number.isFinite(palkka) || palkka < 0 || !arkipyhä) {
        tulosYksittainen.innerHTML = !arkipyhä
            ? '<p class="huom">Valittu päivä ei ole 172 §:n arkipyhä vuonna 2025–2027.</p>'
            : '<p class="huom">Tarkista keskituntiansio.</p>';
        tulosYksittainen.classList.add('näkyvissä');
        return;
    }

    let oikeus = työssaolo !== 'ei-oikeutta';
    let korvaustunnit = 7.65;
    let peruste = 'Korvaukseen oikeutettu työssäolo- tai poissaolotilanne.';

    if (tyyppi === 'osa-aikainen') {
        if (document.getElementById('osaAikainenTyyppi').value === 'kiintea') {
            const viikkoaika = parseFloat(document.getElementById('viikkoaika').value);
            if (!Number.isFinite(viikkoaika) || viikkoaika < 0) {
                tulosYksittainen.innerHTML = '<p class="huom">Anna osa-aikaisen viikkotyöaika.</p>';
                tulosYksittainen.classList.add('näkyvissä');
                return;
            }
            korvaustunnit = viikkoaika / 5;
        } else {
            const tunnit = parseFloat(document.getElementById('osaAikainenKolmenKuukaudenTunnit').value);
            if (!Number.isFinite(tunnit) || tunnit < 0) {
                tulosYksittainen.innerHTML = '<p class="huom">Anna 3 kuukauden työajatunnit.</p>';
                tulosYksittainen.classList.add('näkyvissä');
                return;
            }
            korvaustunnit = (tunnit / 13) / 5;
        }
        peruste = 'Osa-aikainen työntekijä: viikkotyöaika jaettuna viidellä.';
    } else if (tyyppi === 'tarvittaessa') {
        const tunnit = parseFloat(document.getElementById('kolmenKuukaudenTunnit').value);
        if (!Number.isFinite(tunnit) || tunnit < 0) {
            tulosYksittainen.innerHTML = '<p class="huom">Anna 3 kuukauden työajatunnit.</p>';
            tulosYksittainen.classList.add('näkyvissä');
            return;
        }
        oikeus = työssaolo !== 'ei-oikeutta';
        korvaustunnit = 7.65 * ((tunnit / 13) / 38.25);
        peruste = 'Tarvittaessa työhön tuleva: 3 kuukauden keskiarvon mukainen suhteutus.';
    }

    if (!oikeus) peruste = 'Ei 172 §:n työssäoloedellytystä.';
    const korvaus = oikeus ? korvaustunnit * palkka : 0;

    tulosYksittainen.innerHTML =
        `<p><strong>Päivä:</strong> ${paiva} — ${arkipyhä}</p>` +
        `<p><strong>Peruste:</strong> ${peruste}</p>` +
        `<p><strong>172 § arkipyhäkorvaus:</strong> <span class="summa">${muotoile(korvaus)} €</span></p>` +
        `<p><strong>Laskennallinen aika:</strong> ${muotoile(korvaustunnit)} h</p>`;
    tulosYksittainen.classList.add('näkyvissä');
});
