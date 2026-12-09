/** A chave da escolha do tema no localStorage. */
export const CHAVE_DO_TEMA = "dalbosco-tema";

/**
 * O script que aplica o tema salvo antes do primeiro quadro, para a tela não piscar no claro.
 * Vai no <head> do index.html, antes do CSS: `<script>${SCRIPT_DO_TEMA}</script>`.
 */
export const SCRIPT_DO_TEMA = `(function(){var t="claro";try{if(localStorage.getItem("${CHAVE_DO_TEMA}")==="escuro")t="escuro"}catch(e){}document.documentElement.dataset.tema=t})();`;
