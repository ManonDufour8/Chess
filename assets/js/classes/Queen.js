import Bishop from "./Bishop.js";
import Piece from "./Piece.js";
import Rook from "./Rook.js";

/**
 * Classe représentant une reine sur l'échiquier
 * Combine les déplacements de la tour (lignes droites) et du fou (diagonales)
 * @extends Piece
 */
export default class Queen extends Piece {
  symbole = "Q";

  /**
   * Vérifie si le déplacement de la reine est autorisé
   * Autorise tout déplacement valide pour une tour OU un fou
   * @param {{line, column}} from coordonnées de départ
   * @param {{line, column}} to coordonnées de destination
   * @returns {boolean} vrai si déplacement autorisé
   */
  isMoveLegal = (line, column, findCheck = true) => {
    /* Vérification des règles communes avant d'appliquer la logique spécifique à la reine */
    if (!super.isMoveLegal(line, column, findCheck)) return false;
    /* Le mouvement de la reine est celui du fou et de la tour réuni */
    return (
      Rook.isMoveLegal(this, line, column) ||
      Bishop.isMoveLegal(this, line, column)
    );
  };
}
