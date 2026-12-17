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

function haeArkipyhä(paiva) {
    if (kiinteätArkipyhät[paiva]) return kiinteätArkipyhät[paiva];
    const päivä = new Date(`${paiva}T12:00:00`);
    if (liikkuvatArkipyhät[paiva] && päivä.getDay() >= 1 && päivä.getDay() <= 5) {
        return liikkuvatArkipyhät[paiva];
    }
    return null;
}

function muotoile(arvo) {
    return arvo.toLocaleString('fi-FI', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function päivätäTyypinKenttiä() {
    const tyyppi = document.getElementById('tyypin');
    document.getElementById('osaAikainenRyhmä').hidden = tyyppi.value !== 'osa-aikainen';
    document.getElementById('tarvittaessaRyhmä').hidden = tyyppi.value !== 'tarvittaessa';
}

document.getElementById('tyypin').addEventListener('change', päivätäTyypinKenttiä);
päivätäTyypinKenttiä();

document.getElementById('laskin').addEventListener('submit', function(event) {
    event.preventDefault();

    const palkka = parseFloat(document.getElementById('palkka').value);
    const paiva = document.getElementById('paiva').value;
    const tyyppi = document.getElementById('tyypin').value;
    const tulos = document.getElementById('tulosYksittainen');
    const arkipyhä = haeArkipyhä(paiva);

    if (!Number.isFinite(palkka) || palkka < 0 || !arkipyhä) {
        tulos.innerHTML = !arkipyhä
            ? '<p class="huom">Valittu päivä ei ole 172 §:n arkipyhä vuonna 2025–2027.</p>'
            : '<p class="huom">Tarkista keskituntiansio.</p>';
        tulos.classList.add('näkyvissä');
        return;
    }

    let korvaustunnit = 7.65;
    let peruste = 'Tuntipalkkainen työntekijä.';

    if (tyyppi === 'osa-aikainen') {
        if (document.getElementById('osaAikainenTyyppi').value === 'kiintea') {
            const viikkoaika = parseFloat(document.getElementById('viikkoaika').value);
            if (!Number.isFinite(viikkoaika) || viikkoaika < 0) {
                tulos.innerHTML = '<p class="huom">Anna osa-aikaisen viikkotyöaika.</p>';
                tulos.classList.add('näkyvissä');
                return;
            }
            korvaustunnit = viikkoaika / 5;
        } else {
            const tunnit = parseFloat(document.getElementById('osaAikainenKolmenKuukaudenTunnit').value);
            if (!Number.isFinite(tunnit) || tunnit < 0) {
                tulos.innerHTML = '<p class="huom">Anna 3 kuukauden työajatunnit.</p>';
                tulos.classList.add('näkyvissä');
                return;
            }
            korvaustunnit = (tunnit / 13) / 5;
        }
        peruste = 'Osa-aikainen työntekijä: viikkotyöaika jaettuna viidellä.';
    } else if (tyyppi === 'tarvittaessa') {
        const tunnit = parseFloat(document.getElementById('kolmenKuukaudenTunnit').value);
        if (!Number.isFinite(tunnit) || tunnit < 0) {
            tulos.innerHTML = '<p class="huom">Anna 3 kuukauden työajatunnit.</p>';
            tulos.classList.add('näkyvissä');
            return;
        }
        korvaustunnit = 7.65 * ((tunnit / 13) / 38.25);
        peruste = 'Tarvittaessa työhön tuleva: 3 kuukauden keskiarvon mukainen suhteutus.';
    }

    const korvaus = korvaustunnit * palkka;
    tulos.innerHTML =
        `<p><strong>Päivä:</strong> ${paiva} — ${arkipyhä}</p>` +
        `<p><strong>Peruste:</strong> ${peruste}</p>` +
        `<p><strong>172 § arkipyhäkorvaus:</strong> <span class="summa">${muotoile(korvaus)} €</span></p>` +
        `<p><strong>Laskennallinen aika:</strong> ${muotoile(korvaustunnit)} h</p>`;
    tulos.classList.add('näkyvissä');
});
