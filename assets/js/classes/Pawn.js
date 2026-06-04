import Bishop from "./Bishop.js";
import Board from "./Board.js";
import Game from "./Game.js";
import Knight from "./Knight.js";
import Piece from "./Piece.js";
import Queen from "./Queen.js";
import Rook from "./Rook.js";

/**
 * Classe représentant un pion sur l'échiquier
 * Gère les déplacements simples, la possibilité d'avancer de 2 cases au premier tour, la capture en diagonale, la prise en passant et la transformation
 * @extends Piece
 */
export default class Pawn extends Piece {
  symbole = "P";
  /** @type {boolean} Indique si c'est le premier mouvement du pion */
  firstMove = true;
  /** @type {boolean} Indique si le pion peut être pris en passant */
  passant = false;

  /**
   * Parcourt tout le plateau et remet à false la prise en passant pour qu'elle ne soit pas possible au tour suivant
   * @param {string} color couleur des pions à réinitialiser ('w' ou 'b')
   */
  static resetPassant = (color) => {
    var board = Game.current.board;

    /* La prise en passant n'est possible que pendant le tour immédiatement suivant le double avancement */
    for (let i = 0; i < board.length; i++) {
      for (let y = 0; y < board[i].length; y++) {
        if (
          board[i][y] !== null &&
          board[i][y].color == color &&
          board[i][y] instanceof Pawn
        ) {
          board[i][y].passant = false;
        }
      }
    }
  };

  /**
   * Vérifie si le déplacement du pion est autorisé
   * Gère les cas suivants :
   * - Avance d'une case (colonne inchangée, case vide)
   * - Avance de deux cases (premier mouvement, cases vides)
   * - Capture en diagonale (case occupée par l'adversaire)
   * - Prise en passant (pion adverse qui peut être pris en passant)
   * @param {{line, column}} from coordonnées de départ
   * @param {{line, column}} to coordonnées de destination
   * @returns {boolean} vrai si déplacement autorisé
   */
  isMoveLegal = (line, column, findCheck = true) => {
    /* Vérification des règles communes avant d'appliquer la logique spécifique au pion */
    if (!super.isMoveLegal(line, column, findCheck)) return false;

    var board = Game.current.board;

    /* La ligne valide pour un avancement d'une case qui dépend de la couleur */
    var validLine = this.color == "w" ? this.loc.line - 1 : this.loc.line + 1;
    /* La ligne valide pour un avancement de deux cases, uniquement au premier mouvement */
    var validSpecialLine =
      this.color == "w" ? this.loc.line - 2 : this.loc.line + 2;
    /* Vérification si la colonne cible est bien une diagonale (pour capture) */
    var validChangeColumn =
      this.loc.column + 1 === column || this.loc.column - 1 === column;

    /* Avancement d'une case vers l'avant  */
    if (
      validLine === line &&
      this.loc.column === column &&
      board[line][column] == null
    )
      return true;

    /* Avancement de deux cases : uniquement lors du premier mouvement du pion */
    if (
      validSpecialLine === line &&
      this.loc.column === column &&
      board[line][column] == null &&
      this.firstMove
    ) {
      this.passant = true;
      return true;
    }

    /* Capture en diagonale */
    if (validLine === line && validChangeColumn && board[line][column] != null)
      return true;

    /* Prise en passant */
    var passantLine = this.color == "w" ? line + 1 : line - 1;
    if (
      validLine === line &&
      validChangeColumn &&
      board[passantLine][column] != null &&
      board[passantLine][column].passant
    ) {
      /* Suppression du pion adverse capturé en passant */
      if (this.color == "w") {
        Game.current.board[line + 1][column] = null;
      } else {
        Game.current.board[line - 1][column] = null;
      }
      return true;
    }

    return false;
  };

  /**
   * Appelée automatiquement après chaque déplacement du pion
   * Désactivation de firstMove pour que le double avancement ne soit plus possible
   * Si le pion atteint la dernière ou la première ligne, on déclenche la transformation */
  afterMove = () => {
    this.firstMove = false;
    if (this.loc.line === 0 || this.loc.line === 7) this.promot();
  };

  /**
   * Ouvre la modale de transformation si le pion atteint la dernière ligne
   * Crée et affiche les options de transformation (Reine, Tour, Cavalier, Fou de sa couleur) avec leurs images cliquables
   * @param {{line, column}} loc coordonnées de la case d'arrivée du pion
   */
  promot = () => {
    var { line, column } = this.loc;

    /* Vide la modale avant d'y injecter les nouvelles options de transformation */
    Game.modal.innerHTML = "";

    /* Création de l'image cliquable pour chaque pièce de transformation
       Au clic le pion sur le plateau est remplacé par la pièce choisie, puis la modale se ferme et l'affichage se recharge. */
    var queen = document.createElement("img");
    queen.setAttribute("src", `assets/img/Q${this.color}.png`);
    queen.addEventListener("click", () => {
      Game.current.board[line][column] = new Queen(this.color);
      Game.current.promotePawn = null;
      Game.modal.classList.remove("modal--open");
      Board.reload();
    });

    var rook = document.createElement("img");
    rook.setAttribute("src", `assets/img/R${this.color}.png`);
    rook.addEventListener("click", () => {
      Game.current.board[line][column] = new Rook(this.color);
      Game.current.promotePawn = null;
      Game.modal.classList.remove("modal--open");
      Board.reload();
    });

    var knight = document.createElement("img");
    knight.setAttribute("src", `assets/img/Kn${this.color}.png`);
    knight.addEventListener("click", () => {
      Game.current.board[line][column] = new Knight(this.color);
      Game.current.promotePawn = null;
      Game.modal.classList.remove("modal--open");
      Board.reload();
    });

    var bishop = document.createElement("img");
    bishop.setAttribute("src", `assets/img/B${this.color}.png`);
    bishop.addEventListener("click", () => {
      Game.current.board[line][column] = new Bishop(this.color);
      Game.current.promotePawn = null;
      Game.modal.classList.remove("modal--open");
      Board.reload();
    });

    /* On ajoute les 4 images dans la modale et on l'ouvre
       Le jeu est bloqué pendant la transformation grâce à promotePawn */
    Game.modal.appendChild(queen);
    Game.modal.appendChild(rook);
    Game.modal.appendChild(knight);
    Game.modal.appendChild(bishop);

    Game.modal.classList.add("modal--open");
    Game.current.promotePawn = this;
  };
}
