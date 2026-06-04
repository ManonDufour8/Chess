import Game from "./Game.js";
import Piece from "./Piece.js";

/**
 * Classe représentant une tour sur l'échiquier
 * Se déplace en ligne droite (horizontalement ou verticalement) d'un nombre de cases quelconque
 * @extends Piece
 */
export default class Rook extends Piece {
  symbole = "R";

  /**
   * Vérifie si le déplacement en ligne droite est autorisé
   * Contrôle qu'aucune pièce ne se trouve sur son chemin
   * @param {Piece} piece la pièce effectuant le déplacement
   * @param {{line, column}} from coordonnées de départ
   * @param {{line, column}} to coordonnées de destination
   * @returns {boolean} vrai si déplacement autorisé
   */
  static isMoveLegal = (piece, line, column) => {
    var board = Game.current.board;

    /* Mouvement vertical */
    if (piece.loc.line !== line && piece.loc.column === column) {
      if (line > piece.loc.line) {
        /* Déplacement vers le bas */
        for (let i = piece.loc.line + 1; i != line; i++) {
          if (board[i][column] !== null) {
            return false;
          }
        }
      } else {
        /* Déplacement vers le haut */

        for (let i = piece.loc.line - 1; i != line; i--) {
          if (board[i][column] !== null) {
            return false;
          }
        }
      }
      return true;

      /* Mouvement horizontal */
    } else if (piece.loc.line === line && piece.loc.column !== column) {
      if (column > piece.loc.column) {
        /* Déplacement vers la droite */
        for (let i = piece.loc.column + 1; i != column; i++) {
          if (board[line][i] !== null) {
            return false;
          }
        }
      } else {
        /* Déplacement vers la gauche */
        for (let i = piece.loc.column - 1; i != column; i--) {
          if (board[line][i] !== null) {
            return false;
          }
        }
      }
      return true;
    }
    return false;
  };

  /**
   * Appelle Rook.isMoveLegal()
   * @param {{line, column}} from coordonnées de départ
   * @param {{line, column}} to coordonnées de destination
   * @returns {boolean} vrai si déplacement autorisé
   */
  isMoveLegal = (line, column, findCheck = true) => {
    /* Vérification des règles communes avant d'appliquer la logique spécifique à la tour */
    if (!super.isMoveLegal(line, column, findCheck)) return false;

    return Rook.isMoveLegal(this, line, column);
  };
}
