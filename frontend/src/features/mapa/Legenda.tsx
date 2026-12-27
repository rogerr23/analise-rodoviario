import { FAIXAS_GRAVES, MINIMO_PERCENTUAL, type Modo } from "./regras";

const [F1, F2] = FAIXAS_GRAVES;

type LegendaProps = { modo: Modo; soGraves: boolean; comTrecho: boolean };

const trechoAberto = (
  <ul>
    <Item classe="trecho">Trecho aberto</Item>
  </ul>
);

export function Legenda({ modo, soGraves, comTrecho }: LegendaProps) {
  if (modo === "calor") {
    return (
      <div className="legenda">
        <strong>Concentração de acidentes</strong>
        <div className="legenda-calor" aria-hidden="true" />
        <div className="legenda-pontas">
          <span>Menos</span>
          <span>Mais</span>
        </div>
        <p className="suave">Mostra quantidade, não gravidade.</p>
        {comTrecho && trechoAberto}
      </div>
    );
  }
  return (
    <div className="legenda">
      <strong>Grupos: tamanho é quantidade, cor é gravidade</strong>
      <ul>
        <Item classe="baixa">Menos de {F1}% graves</Item>
        <Item classe="media">
          De {F1}% a menos de {F2}%
        </Item>
        <Item classe="alta">{F2}% ou mais</Item>
        <Item classe="neutro">Menos de {MINIMO_PERCENTUAL} acidentes</Item>
      </ul>
      {soGraves && (
        <p className="aviso">Com o filtro de graves, todo grupo tem 100% de graves.</p>
      )}
      <strong>Um acidente</strong>
      <ul>
        <Item classe="alta">Grave</Item>
        <Item classe="neutro">Não grave</Item>
        <Item classe="anel">Local suspeito</Item>
      </ul>
      {comTrecho && trechoAberto}
    </div>
  );
}

function Item({ classe, children }: { classe: string; children: React.ReactNode }) {
  return (
    <li>
      <i className={`marca marca-${classe}`} aria-hidden="true" />
      {children}
    </li>
  );
}
