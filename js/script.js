const EVOLUCAO_PADRAO =
        "Exemplo de evolução: Paciente presente para atendimento psicológico, demonstrando adequado estado emocional. " +
        "Foram trabalhados aspectos relacionados ao desenvolvimento emocional e comportamental. " +
        "Manteve adequado nível de engajamento durante a sessão. Evolução considerada satisfatória com progressos observados.";

      let sessaoCount = 0;

      function adicionarSessao() {
        sessaoCount++;
        const id = sessaoCount;
        const container = document.getElementById("lista-sessoes");
        const div = document.createElement("div");
        div.className = "sessao-card";
        div.id = `sessao-${id}`;
        div.innerHTML = `
          <div class="sessao-num">Atendimento ${id}</div>
          ${id > 1 ? `<button class="btn-remover" onclick="removerSessao(${id})">✕ Remover</button>` : ""}
          <div class="row">
            <div class="field">
              <label>Data do atendimento</label>
              <input type="date" id="data-${id}" />
            </div>
          </div>
          <div class="row" style="margin-top:14px">
            <div class="field full">
              <label>Texto da evolução</label>
              <textarea id="evolucao-${id}" rows="5" placeholder="${EVOLUCAO_PADRAO}"></textarea>
            </div>
          </div>
        `;
        container.appendChild(div);
      }

      function removerSessao(id) {
        const el = document.getElementById(`sessao-${id}`);
        if (el) el.remove();
        renumerarSessoes();
      }

      function renumerarSessoes() {
        const cards = document.querySelectorAll(".sessao-card");
        cards.forEach((card, i) => {
          const numEl = card.querySelector(".sessao-num");
          if (numEl) numEl.textContent = `Atendimento ${i + 1}`;
        });
      }

      function formatarData(valor) {
        if (!valor) return "";
        const [ano, mes, dia] = valor.split("-");
        return `DIA ${dia}/${mes}/${ano}`;
      }

      function gerarPreview() {
        const paciente = document.getElementById("nomePaciente").value.trim().toUpperCase();

        if (!paciente) {
          alert("Preencha o nome do paciente.");
          return;
        }

        const cards = document.querySelectorAll(".sessao-card");
        if (cards.length === 0) {
          alert("Adicione pelo menos um atendimento.");
          return;
        }

        let blocos = "";
        let valido = true;

        cards.forEach((card, i) => {
          const idMatch = card.id.match(/sessao-(\d+)/);
          if (!idMatch) return;
          const id = idMatch[1];

          const dataVal = document.getElementById(`data-${id}`)?.value;
          const evolucao = document.getElementById(`evolucao-${id}`)?.value.trim() || "";

          if (!dataVal) {
            alert(`Preencha a data do atendimento ${i + 1}.`);
            valido = false;
            return;
          }

          const dataFormatada = formatarData(dataVal);
          blocos += `
            <div class="evolution-block">
              <div class="session-box">
                <p><strong>${dataFormatada}</strong></p>
              </div>
              <p class="evolution-text">${evolucao}</p>
            </div>
          `;
        });

        if (!valido) return;

        const docContent = document.getElementById("doc-content");
        docContent.innerHTML = `
          <div class="pdf-page">
            <div class="page-content">
              <div class="doc-title">EVOLUÇÃO TERAPÊUTICA PARA CONVÊNIO</div>
              <div class="doc-patient-info">
                <p><strong>Paciente: ${paciente}</strong></p>
              </div>
            </div>
          </div>
        `;
        document.getElementById("formulario").style.display = "none";
        document.getElementById("preview-container").style.display = "block";

        const origem = document.createElement("div");
        origem.innerHTML = blocos;

        let pagina = docContent.querySelector(".pdf-page");
        let conteudo = pagina.querySelector(".page-content");

        const criarPagina = () => {
          const novaPagina = document.createElement("div");
          novaPagina.className = "pdf-page";
          novaPagina.innerHTML = '<div class="page-content"></div>';
          docContent.appendChild(novaPagina);
          pagina = novaPagina;
          conteudo = novaPagina.querySelector(".page-content");
        };

        Array.from(origem.children).forEach((bloco) => {
          conteudo.appendChild(bloco.cloneNode(true));

          if (conteudo.scrollHeight > conteudo.clientHeight) {
            conteudo.removeChild(conteudo.lastElementChild);
            criarPagina();
            conteudo.appendChild(bloco.cloneNode(true));

            if (conteudo.scrollHeight > conteudo.clientHeight) {
              conteudo.removeChild(conteudo.lastElementChild);

              const texto = bloco.querySelector(".evolution-text");
              if (!texto) return;

              const palavras = texto.textContent.trim().split(/\s+/);
              let inicio = 0;

              while (inicio < palavras.length) {
                let baixo = 1;
                let alto = palavras.length - inicio;
                let melhor = 0;

                while (baixo <= alto) {
                  const meio = Math.floor((baixo + alto) / 2);
                  const blocoTeste = bloco.cloneNode(true);
                  blocoTeste.querySelector(".evolution-text").textContent =
                    palavras.slice(inicio, inicio + meio).join(" ");

                  conteudo.appendChild(blocoTeste);
                  const cabeNaPagina = conteudo.scrollHeight <= conteudo.clientHeight;
                  conteudo.removeChild(blocoTeste);

                  if (cabeNaPagina) {
                    melhor = meio;
                    baixo = meio + 1;
                  } else {
                    alto = meio - 1;
                  }
                }

                if (melhor === 0) {
                  criarPagina();
                  continue;
                }

                const blocoFinal = bloco.cloneNode(true);
                blocoFinal.querySelector(".evolution-text").textContent =
                  palavras.slice(inicio, inicio + melhor).join(" ");
                conteudo.appendChild(blocoFinal);
                inicio += melhor;

                if (inicio < palavras.length) {
                  criarPagina();
                }
              }
            }
          }
        });

        window.scrollTo(0, 0);
      }

      function voltarFormulario() {
        document.getElementById("preview-container").style.display = "none";
        document.getElementById("formulario").style.display = "block";
        window.scrollTo(0, 0);
      }

      function gerarPDF() {
        const paciente = document.getElementById("nomePaciente")?.value.trim() ||
          document.getElementById("doc-content").querySelector(".doc-patient-info p")?.textContent.replace("Paciente:", "").trim() ||
          "paciente";
        const nomeArquivo = `Evolucoes_${paciente.replace(/\s+/g, "_")}.pdf`;

        const opt = {
          margin: 0,
          filename: nomeArquivo,
          image: { type: "jpeg", quality: 1 },
          html2canvas: { scale: 2, useCORS: true },
          pagebreak: { mode: ["css", "legacy"], avoid: ".evolution-block" },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        };

        // Porteiro de dispositivo: só é "celular" se o userAgent indicar isso.
        const eCelular = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

        html2pdf().set(opt).from(document.getElementById("doc-content")).outputPdf("blob").then((pdfBlob) => {
          const arquivo = new File([pdfBlob], nomeArquivo, {type: "application/pdf"});

          // Celular + suporte a compartilhamento → menu nativo (Salvar em Arquivos, etc.)
          if (eCelular && navigator.canShare && navigator.canShare({ files: [arquivo]})){
            navigator.share({
              files: [arquivo],
              title: "Evolução",
              text: "Segue em anexo o PDF da evolução.",
            })
            .then(() => console.log("Compartilhado com sucesso!"))
            .catch((error) => console.log("Erro ao compartilhar:", error))
          } else {
            // Computador (ou celular sem compartilhamento) → download direto reaproveitando o blob.
            const url = URL.createObjectURL(pdfBlob);
            const link = document.createElement("a");
            link.href = url;
            link.download = nomeArquivo;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
          }
        });
      }

      // Inicia com uma sessão já aberta
      adicionarSessao();