import Game from "./Game.js";
import Piece from "./Piece.js";

/**
 * Classe représentant un cavalier sur l'échiquier
 * Le cavalier se déplace en "L" : 2 cases dans une direction puis 1 case perpendiculairement
 * Peut sauter par-dessus les autres pièces
 * @extends Piece
 */
export default class Knight extends Piece {
  symbole = "Kn";

  /**
   * Vérifie si le déplacement du cavalier est autorisé
   * Gère les 8 cases atteignables en L depuis la position actuelle
   * @param {{line, column}} from coordonnées de départ
   * @param {{line, column}} to coordonnées de destination
   * @returns {boolean} vrai si déplacement autorisé
   */
  isMoveLegal = (line, column, findCheck = true) => {
    /* Vérification des règles communes avant d'appliquer la logique spécifique au cavalier */
    if (!super.isMoveLegal(line, column, findCheck)) return false;

    var board = Game.current.board;

    /* 2 cases à gauche, 1 case en haut ou en bas */
    if (
      this.loc.column - 2 === column &&
      (this.loc.line - 1 === line || this.loc.line + 1 === line)
    ) {
      return true;
    }

    /* 2 cases à droite, 1 case en haut ou en bas */
    if (
      this.loc.column + 2 === column &&
      (this.loc.line - 1 === line || this.loc.line + 1 === line)
    ) {
      return true;
    }

    /* 2 cases en haut, 1 case à gauche ou à droite */
    if (
      this.loc.line - 2 === line &&
      (this.loc.column - 1 === column || this.loc.column + 1 === column)
    ) {
      return true;
    }

    /* 2 cases en bas, 1 case à gauche ou à droite */

    if (
      this.loc.line + 2 === line &&
      (this.loc.column - 1 === column || this.loc.column + 1 === column)
    ) {
      return true;
    }

    return false;
  };
}
