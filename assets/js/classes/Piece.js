import Board from "./Board.js";
import Game from "./Game.js";

export default class Piece {
  /** @type {string} Couleur de la pièce ('w' pour blanc, 'b' pour noir) */
  color;
  /** @type {boolean} Indique si la pièce est en train de capturer */
  is_capture = false;

  /* Champ privé stockant la position en cache */

  #loc = null;

  /** Getter de la position de la pièce sur le plateau
   * Si la position est déjà en cache, on la retourne directement pour éviter de parcourir le plateau
   * Sinon on parcourt tout le tableau board pour retrouver la case qui contient cette instance
   * Une fois trouvée, on met la position en cache dans #loc pour les prochains appels */
  get loc() {
    if (this.#loc) return this.#loc;

    var board = Game.current.board;

    for (let i = 0; i < board.length; i++) {
      for (let y = 0; y < board[i].length; y++) {
        if (board[i][y] == this) {
          this.#loc = { line: i, column: y };
          return this.#loc;
        }
      }
    }
  }

  /** Setter de la position de la pièce
   * Quand nouvelle position renseignée, on vide l'ancienne case du plateau (null)
   * Puis on place la pièce sur la nouvelle case
   * Mise à jour du cache #loc avec la nouvelle position */
  set loc(newLoc) {
    var board = Game.current.board;
    board[this.loc.line][this.loc.column] = null;
    board[newLoc.line][newLoc.column] = this;
    this.#loc = { line: newLoc.line, column: newLoc.column };
  }

  /**
   * Crée une nouvelle pièce
   * @param {string} color couleur de la pièce ('w' ou 'b')
   * @throws {Error} Si instanciée directement depuis la classe d'une piece
   */
  constructor(color) {
    this.color = color;

    if (this.constructor === Piece) {
      throw new Error(
        "La classe abstraite 'Piece' ne peut pas etre instanciée.$",
      );
    }
  }

  /**
   * Déplace la pièce vers la case indiquée si le mouvement est valide
   * Parcourt le plateau pour trouver la position actuelle de la pièce, appelle isMoveLegal
   * Applique une classe CSS "wrong" pour indiquer l'impossibilité de poser une pièce sur une case
   * @param {number} line ligne de destination
   * @param {number} column colonne de destination
   * @returns {boolean} vrai si déplacement a été effectué
   */
  move = (line, column) => {
    if (this.isMoveLegal(line, column)) {
      /* Le setter loc s'occupe de vider l'ancienne case et de placer la pièce sur la nouvelle */
      this.loc = { line, column };
      /* La méthode afterMove est appelée dans le cas d'un comportement spécifique d'une piece après un déplacement (ex: le pion qui se transforme) */
      if (this.afterMove) this.afterMove();
      return true;
    }

    /* Le mouvement est invalide : on déclenche l'animation visuelle de la case ciblée */
    Board.wrong(line, column);
    return false;
  };

  /**
   * Vérifie si le déplacement de la pièce est autorisé
   * Doit être implémentée dans chaque classe enfant
   * @throws {Error} Si non implémentée dans la classe enfant
   */
  isMoveLegal(line, column, findCheck = true) {
    var game = Game.current;

    /* Empêche de manger une pièce de sa propre couleur */
    if (
      game.board[line][column] !== null &&
      game.board[line][column].color === this.color
    )
      return false;

    /* Simulation du mouvement pour détecter si le roi allié se retrouverait en échec */
    if (findCheck) {
      /* Sauvegarde de l'état actuel avant la simulation du déplacement */
      var eatenPiece = game.board[line][column];
      var currentLoc = { line: this.loc.line, column: this.loc.column };

      /* Application temporaire du mouvement sur le plateau */
      this.loc = { line, column };

      /* Recherche du roi allié sur le plateau */
      var king = game.destructuredBoard.find(
        (piece) =>
          piece !== null &&
          piece.symbole === "Ki" &&
          piece.color === this.color,
      );

      /* Vérification si le roi allié est en échec dans cette configuration simulée */
      var isCheck = king.isCheck();

      /* Annulation la simulation, la pièce est remise à sa position d'origine */
      this.loc = { line: currentLoc.line, column: currentLoc.column };
      game.board[line][column] = eatenPiece;

      /* Le mouvement est légal uniquement si le roi n'est pas en échec après le déplacement */
      return !isCheck;
    }

    return true;
  }

  /** Calcule toutes les cases atteignables
   * Parcourt l'ensemble du plateau et appelle isMoveLegal pour chaque case
   * Retourne un tableau d'objets {line, column} représentant les destinations valides */
  possibility = () => {
    var board = Game.current.board;

    var possibility = [];

    for (let i = 0; i < board.length; i++) {
      for (let y = 0; y < board[i].length; y++) {
        if (this.isMoveLegal(this.loc.line, this.loc.column)) {
          possibility.push({
            line: i,
            column: y,
          });
        }
      }
    }

    return possibility;
  };
}
