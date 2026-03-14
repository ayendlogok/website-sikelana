class DashboardHandler {
  constructor() {
    let url = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRP4bbJ3NAlY50qRwDUGuzAs_YtlV9fNGTULLhP7fDwjGSteyv2zzBk3DDPGTGFnrBsLWGw7ZWjHyQL/pubhtml";
    if (url.endsWith('/pubhtml')) {
        url = url.replace('/pubhtml', '/pub?output=csv');
    }
    this.GOOGLE_SHEETS_CSV_URL = url; 

    this.fallbackData = {
      summary: {
        rataRata: 0,
        layakTinggi: 0,
        layakSedang: 0,
      },
      kecamatanData: {
        labels: ["Kejobong", "Purbalingga", "Kertanegara", "Bukateja", "Karanganayar", "Karangreja"],
        scores: [0, 0, 0, 0, 0, 0],
      },
      genderData: {
        labels: ["Layak Tinggi", "Layak Sedang", "Layak Dasar", "Lainnya"],
        percentages: [0, 0, 0, 0],
      },
    };
  }

  async getStats() {
    if (!this.GOOGLE_SHEETS_CSV_URL) {
      console.log("No CSV URL provided. Using empty data state.");
      return this.fallbackData;
    }

    try {
      const response = await fetch(this.GOOGLE_SHEETS_CSV_URL);
      if (!response.ok) throw new Error("Gagal memuat data dari spreadsheet");
      const csvText = await response.text();
      return this.parseCSV(csvText);
    } catch (e) {
      console.error("Error mengambil data real-time:", e);
      return this.fallbackData;
    }
  }

  parseCSV(csvText) {
    try {
      const rows = [];
      let row = [];
      let inQuotes = false;
      let val = '';
      for (let i = 0; i < csvText.length; i++) {
        let char = csvText[i];
        if (inQuotes) {
          if (char === '"') {
            if (i < csvText.length - 1 && csvText[i+1] === '"') {
              val += '"';
              i++;
            } else {
              inQuotes = false;
            }
          } else {
            val += char;
          }
        } else {
          if (char === '"') {
            inQuotes = true;
          } else if (char === ',') {
            row.push(val);
            val = '';
          } else if (char === '\n') {
            row.push(val);
            rows.push(row);
            row = [];
            val = '';
          } else if (char !== '\r') {
            val += char;
          }
        }
      }
      if (val || row.length > 0) {
        row.push(val);
        rows.push(row);
      }

      if (rows.length <= 1) return this.fallbackData;

      const headers = rows[0];
      let scoreIdx = -1;
      let kecIdx = -1;
      
      for(let i=0; i<headers.length; i++){
          let h = headers[i].toLowerCase();
          if(h.includes('score') || h.includes('skor')) scoreIdx = i;
          if((h.includes('pilih kecamatan') || h.includes('kecamatan')) && h.length < 25) kecIdx = i;
      }
      
      if (scoreIdx === -1 || kecIdx === -1) return this.fallbackData;

      let totalScore = 0;
      let count = 0;
      let layakTinggiCount = 0;
      let layakSedangCount = 0;
      let layakDasarCount = 0;
      let lainnyaCount = 0;

      const kecDataMap = {};

      for (let i = 1; i < rows.length; i++) {
        if (rows[i].length <= Math.max(scoreIdx, kecIdx)) continue;
        
        let rawScore = rows[i][scoreIdx];
        if(!rawScore) continue;
        
        
        let scoreMatch = rawScore.match(/(\d+)/);
        if (!scoreMatch) continue;
        
        let score = parseInt(scoreMatch[1], 10);
        let kec = rows[i][kecIdx].trim();
        if(!kec) continue;

        totalScore += score;
        count++;

     
        if (score >= 80) layakTinggiCount++;
        else if (score >= 60) layakSedangCount++;
        else if (score >= 40) layakDasarCount++;
        else lainnyaCount++;

      
        if (!kecDataMap[kec]) {
          kecDataMap[kec] = { totalScore: 0, count: 0 };
        }
        kecDataMap[kec].totalScore += score;
        kecDataMap[kec].count++;
      }

      if (count === 0) return this.fallbackData;

      const rataRata = Math.round(totalScore / count);
      const pctTinggi = Math.round((layakTinggiCount / count) * 100);
      const pctSedang = Math.round((layakSedangCount / count) * 100);

      const kecLabels = Object.keys(kecDataMap);
      const kecScores = kecLabels.map(k => Math.round(kecDataMap[k].totalScore / kecDataMap[k].count));

      return {
        summary: {
          rataRata: rataRata,
          layakTinggi: pctTinggi,
          layakSedang: pctSedang,
        },
        kecamatanData: {
          labels: kecLabels.length > 0 ? kecLabels : this.fallbackData.kecamatanData.labels,
          scores: kecScores.length > 0 ? kecScores : this.fallbackData.kecamatanData.scores,
        },
        genderData: {
          labels: ["Layak Tinggi", "Layak Sedang", "Layak Dasar", "Lainnya"],
          percentages: [
            Math.round((layakTinggiCount / count) * 100) || 0,
            Math.round((layakSedangCount / count) * 100) || 0,
            Math.round((layakDasarCount / count) * 100) || 0,
            Math.round((lainnyaCount / count) * 100) || 0
          ],
        },
      };

    } catch (e) {
      console.error("Error parsing CSV:", e);
      return this.fallbackData;
    }
  }
}

window.dashboardHandler = new DashboardHandler();
