import Game from "./Game.js";
import Piece from "./Piece.js";

/**
 * Classe représentant un fou sur l'échiquier
 * Se déplace en diagonale d'un nombre de cases quelconque
 * @extends Piece
 */
export default class Bishop extends Piece {
  symbole = "B";

  /**
   * Vérifie si le déplacement en diagonale est autorisé
   * Gère les 4 directions diagonales et contrôle qu'aucune pièce ne se trouve sur son chemin
   * @param {Piece} piece pièce effectuant le déplacement
   * @param {{line, column}} from coordonnées de départ
   * @param {{line, column}} to coordonnées de destination
   * @returns {boolean} vrai si déplacement autorisé
   */
  static isMoveLegal = (piece, line, column) => {
    var board = Game.current.board;

    /* Calcule l'écart entre la position actuelle et la destination */
    var lineDiff = line - piece.loc.line;
    var columnDiff = column - piece.loc.column;

    /* Haut gauche */
    if (lineDiff == columnDiff && lineDiff < 0) {
      for (let i = 1; i != piece.loc.line - line; i++) {
        if (board[piece.loc.line - i][piece.loc.column - i] !== null) {
          return false;
        }
      }
      return true;
    }

    /* Haut droite */
    if (lineDiff + columnDiff == 0 && lineDiff < 0) {
      for (let i = 1; i != piece.loc.line - line; i++) {
        if (board[piece.loc.line - i][piece.loc.column + i] !== null) {
          return false;
        }
      }
      return true;
    }

    /* Bas gauche */
    if (lineDiff + columnDiff == 0 && lineDiff > 0) {
      for (let i = 1; i != line - piece.loc.line; i++) {
        if (board[piece.loc.line + i][piece.loc.column - i] !== null) {
          return false;
        }
      }
      return true;
    }

    /* Bas droite */
    if (lineDiff == columnDiff && lineDiff > 0) {
      for (let i = 1; i != line - piece.loc.line; i++) {
        if (board[piece.loc.line + i][piece.loc.column + i] !== null) {
          return false;
        }
      }
      return true;
    }

    return false;
  };

  /**
   * Appelle Bishop.isMoveLegal()
   * @param {{line, column}} from coordonnées de départ
   * @param {{line, column}} to coordonnées de destination
   * @returns {boolean} vrai si déplacement autorisé
   */
  isMoveLegal = (line, column, findCheck = true) => {
    /* Vérifie les règles communes à toutes les pièces */
    if (!super.isMoveLegal(line, column, findCheck)) return false;

    return Bishop.isMoveLegal(this, line, column);
  };
}
