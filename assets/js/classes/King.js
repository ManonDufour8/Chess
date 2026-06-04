import Game from "./Game.js";
import Piece from "./Piece.js";

/**
 * Classe représentant le roi sur l'échiquier
 * Se déplace d'une seule case dans n'importe quelle direction
 * Ne peut pas se déplacer sur une case attaquée par l'adversaire
 * @extends Piece
 */
export default class King extends Piece {
  symbole = "Ki";

  /* Vérifie si ce roi est actuellement en échec
     Parcourt toutes les pièces du plateau et regarde si une pièce adverse peut légalement atteindre la case du roi
     Paramètre findCheck passé à false pour éviter boucle infinie */
  isCheck = () => {
    var board = Game.current.board;

    for (let i = 0; i < board.length; i++) {
      for (let y = 0; y < board[i].length; y++) {
        if (board[i][y] !== null && board[i][y].color != this.color) {
          if (board[i][y].isMoveLegal(this.loc.line, this.loc.column, false))
            return true;
        }
      }
    }
    return false;
  };

  /**
   * Vérifie si le déplacement du roi est autorisé
   * Limite le déplacement à 1 case maximum dans toutes les directions
   * Simule le déplacement sur le plateau pour vérifier qu'aucune pièce adverse n'attaque la case de destination, puis restaure l'état initial de la case si le mouvement souhaité est invalide
   * @param {{line, column}} from coordonnées de départ
   * @param {{line, column}} to coordonnées de destination
   * @returns {boolean} vrai si déplacement autorisé et case de destination sûre
   */
  isMoveLegal = (line, column, findCheck = true) => {
    /* Vérification des règles communes : ne pas manger un allié et ne pas se mettre en échec
       Simulation du mouvement et appelle de isCheck, garanti que le roi ne se déplace pas vers une case attaquée */
    if (!super.isMoveLegal(line, column, findCheck)) return false;

    var board = Game.current.board;

    /* Calcul de l'écart entre la position actuelle et la destination */
    var lineDiff = line - this.loc.line;
    var columnDiff = column - this.loc.column;

    return (
      lineDiff >= -1 && lineDiff <= 1 && columnDiff >= -1 && columnDiff <= 1
    );
  };
}
