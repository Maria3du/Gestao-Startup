 const map = L.map('map').setView([-14.2, -51.9], 4); 
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap'
    }).addTo(map);

    let refMarker;

    // Função para gerar código aleatório
    function gerarCodigo() {
      return Math.floor(10000 + Math.random() * 90000); 
    }

    // Função para mostrar pontos de coleta
    async function buscarPontos(lat, lon) {
      if (refMarker) refMarker.remove();
      refMarker = L.marker([lat, lon]).addTo(map).bindPopup("Ponto de referência");
      map.setView([lat, lon], 14);

      const query = `
        [out:json][timeout:25];
        (
          node["amenity"="recycling"](around:5000,${lat},${lon});
        );
        out;
      `;
      const res = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: new URLSearchParams({ data: query })
      });
      const data = await res.json();

      if (data.elements.length === 0) {
        alert("Nenhum ponto de coleta encontrado perto.");
      } else {
        data.elements.forEach(el => {
          const nome = el.tags.name || "Ponto de reciclagem";
          const horario = el.tags.opening_hours || "Não informado";
          
          // Montar lista do que coleta
          let aceita = [];
          for (const chave in el.tags) {
            if (chave.startsWith("recycling:") && el.tags[chave] === "yes") {
              aceita.push(chave.replace("recycling:", ""));
            }
          }
          if (aceita.length === 0) aceita.push("Materiais não especificados");

          // HTML do popup
          const conteudo = `
            <div class="popup-content">
              <b>${nome}</b><br>
              <b>Coleta:</b> ${aceita.join(", ")}<br>
              <b>Horário:</b> ${horario}<br>
              <button class="popup-btn" onclick="alert('Seu código: ${gerarCodigo()}')">
                Gerar código
              </button>
            </div>
          `;

          L.marker([el.lat, el.lon])
            .addTo(map)
            .bindPopup(conteudo);
        });
      }
    }

    // Botão: localização do usuário
    document.getElementById('btnLoc').addEventListener('click', () => {
      if (!navigator.geolocation) {
        alert("Seu navegador não suporta geolocalização");
        return;
      }
      navigator.geolocation.getCurrentPosition(pos => {
        buscarPontos(pos.coords.latitude, pos.coords.longitude);
      }, () => alert("Não foi possível pegar sua localização"));
    });

    // Botão: buscar por endereço
    document.getElementById('btnBusca').addEventListener('click', async () => {
      const endereco = document.getElementById('endereco').value.trim();
      if (!endereco) return;

      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(endereco)}`;
      const res = await fetch(url);
      const dados = await res.json();

      if (dados.length === 0) {
        alert("Endereço não encontrado");
      } else {
        const lat = parseFloat(dados[0].lat);
        const lon = parseFloat(dados[0].lon);
        buscarPontos(lat, lon);
      }
    });