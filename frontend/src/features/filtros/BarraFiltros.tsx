import type { FiltrosDisponiveis } from "../../api/filtros";
import { enderecoDoCsv } from "../../api/mapa";
import { contarAtivos, type Filtros, listarMeses, SEM_FILTROS } from "../../filtros";
import { EscolhaPeriodo } from "./EscolhaPeriodo";

type Marca = "soGraves" | "noite" | "pedestre" | "moto" | "ocultarSuspeitos";

const MARCAS: { campo: Marca; nome: string }[] = [
  { campo: "soGraves", nome: "Só graves" },
  { campo: "noite", nome: "À noite" },
  { campo: "pedestre", nome: "Com pedestre" },
  { campo: "moto", nome: "Com moto" },
  { campo: "ocultarSuspeitos", nome: "Ocultar locais suspeitos" },
];

type BarraFiltrosProps = {
  filtros: Filtros;
  aoMudar: (parte: Partial<Filtros>) => void;
  disponiveis: FiltrosDisponiveis;
};

export function BarraFiltros({ filtros, aoMudar, disponiveis }: BarraFiltrosProps) {
  const ativos = contarAtivos(filtros);

  return (
    <section className="filtros" aria-label="Filtros">
      <label className="campo">
        <span>Rodovia</span>
        <select
          value={filtros.br ?? ""}
          onChange={(e) => aoMudar({ br: e.target.value ? Number(e.target.value) : null })}
        >
          <option value="">Todas</option>
          {disponiveis.rodovias.map((br) => (
            <option key={br} value={br}>
              BR-{String(br).padStart(3, "0")}
            </option>
          ))}
        </select>
      </label>

      <EscolhaPeriodo
        periodo={filtros.periodo}
        aoMudar={(periodo) => aoMudar({ periodo })}
        meses={listarMeses(disponiveis.data_inicio, disponiveis.data_fim)}
      />

      <div className="filtros-marcas">
        {MARCAS.map(({ campo, nome }) => (
          <button
            key={campo}
            type="button"
            aria-pressed={filtros[campo]}
            onClick={() => aoMudar({ [campo]: !filtros[campo] })}
          >
            {nome}
          </button>
        ))}
      </div>

      <div className="filtros-acoes">
        {/* Sempre ocupa o lugar dele, para a barra não se mexer quando aparece. */}
        <button
          type="button"
          className={ativos === 0 ? "limpar-inativo" : undefined}
          onClick={() => aoMudar(SEM_FILTROS)}
        >
          Limpar
        </button>
        <a className="botao" href={enderecoDoCsv(filtros)} download>
          Exportar CSV
        </a>
      </div>
    </section>
  );
}
