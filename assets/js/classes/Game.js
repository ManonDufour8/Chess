import Bishop from "./Bishop.js";
import Board from "./Board.js";
import King from "./King.js";
import Knight from "./Knight.js";
import Pawn from "./Pawn.js";
import Piece from "./Piece.js";
import Queen from "./Queen.js";
import Rook from "./Rook.js";

/**
 * Classe gérant le déroulement d'une partie
 * Gère l'initialisation du plateau, la sélection des pièces, la gestion des tours et les conditions de fin de partie
 */
export default class Game {
  static text;
  static title;
  static modal;

  /** @type {Game} Partie en cours */
  static current;

  /** @type {string} Couleur du joueur dont c'est le tour ('w' ou 'b') */
  player = "w";

  /** @type {Piece} Pièce actuellement sélectionnée par le joueur */
  selectedPiece = null;

  /** @type {HTMLElement} Case HTML actuellement sélectionnée */
  selectedCase = null;

  /** @type {Pawn} Pion en attente de se transformer en une autre pièce */
  promotePawn = null;

  /* Indique si la partie est terminée
     Dès que cette valeur passe à true, tous les clics sur le plateau sont ignorés */
  isFinish = false;

  /** @type {Array} Tableau représentant l'état du plateau */
  board = [
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
  ];

  /**
   * Crée une nouvelle partie et initialise le plateau avec toutes les pièces correctement placées
   **/
  constructor() {
    for (let i = 0; i < 8; i++) {
      this.board[6][i] = new Pawn("w");
    }
    this.board[7][0] = new Rook("w");
    this.board[7][7] = new Rook("w");
    this.board[7][2] = new Bishop("w");
    this.board[7][5] = new Bishop("w");
    this.board[7][1] = new Knight("w");
    this.board[7][6] = new Knight("w");
    this.board[7][3] = new Queen("w");
    this.board[7][4] = new King("w");

    for (let i = 0; i < 8; i++) {
      this.board[1][i] = new Pawn("b");
    }
    this.board[0][0] = new Rook("b");
    this.board[0][7] = new Rook("b");
    this.board[0][2] = new Bishop("b");
    this.board[0][5] = new Bishop("b");
    this.board[0][1] = new Knight("b");
    this.board[0][6] = new Knight("b");
    this.board[0][3] = new Queen("b");
    this.board[0][4] = new King("b");

    /* Affiche les pièces sur le plateau HTML et active les événements de clic */
    Board.reload(this.board);
    Board.click(this.play);
  }

  /* Permet de parcourir toutes les pièces du plateau d'un seul coup */
  get destructuredBoard() {
    var destructuredBoard = [];

    for (let i = 0; i < this.board.length; i++) {
      destructuredBoard.push(...this.board[i]);
    }

    return destructuredBoard;
  }

  /** Affiche le menu de fin de partie avec un bouton "Rejouer" dans la modale
   * Au clic sur ce bouton la partie actuelle est détruite et une nouvelle se lance */
  static showMenu = () => {
    var btn = document.createElement("btn");
    btn.textContent = "Rejouer";
    btn.classList.add("play-again");

    btn.addEventListener("click", () => {
      /* Destruction de la partie en cours */
      Game.current.dispose();

      /* Remise à zéro des éléments d'interface et fermeture de la modale */
      Game.text.textContent = "texte";
      Game.text.title = "title";
      Game.modal.innerHtml = "";
      Game.modal.classList.remove("modal--open");

      /* Création d'une nouvelle partie qui réinitialise toutes les pièces et le plateau */
      Game.current = new Game();
    });

    Game.modal.appendChild(btn);
    Game.modal.classList.add("modal--open");
  };

  /**
   * Initialise et lance une nouvelle partie
   * Récupère les éléments du DOM nécessaires
   */
  static run = () => {
    /* Initialisation du tableau HTML */
    Board.init();
    Game.text = document.getElementById("text");
    Game.title = document.getElementById("title");
    Game.modal = document.getElementById("modal");
    Game.current = new Game();
  };

  /* Vérifie si le joueur adverse est en échec et mat après le coup qui vient d'être joué
     Le roi n'est pas en échec et mat sous 3 conditions :
     1. Si il peut encore bouger
     2. Si aucune pièce adverse ne peut le capturer
     3. Si une pièce adverse a encore un mouvement légal disponible */
  checkMate = () => {
    /* On cherche le roi adverse dans le plateau */
    var king = this.destructuredBoard.find(
      (piece) =>
        piece !== null && piece instanceof King && piece.color !== this.player,
    );

    if (king.possibility().length > 0) return false;

    var checkMate = false;

    for (let i = 0; i < this.destructuredBoard.length; i++) {
      if (
        this.destructuredBoard[i] !== null &&
        this.destructuredBoard[i].color === this.player
      ) {
        if (
          this.destructuredBoard[i].isMoveLegal(king.loc.line, king.loc.column)
        ) {
          checkMate = true;
          break;
        }
      }
    }

    for (let i = 0; i < this.destructuredBoard.length; i++) {
      if (
        this.destructuredBoard[i] !== null &&
        this.destructuredBoard[i].color !== this.player
      ) {
        if (this.destructuredBoard[i].possibility().length > 0) {
          checkMate = false;
          break;
        }
      }
    }

    return checkMate;
  };

  /* Déclenche la fin de partie : affiche le gagnant dans le titre et ouvre le menu pour rejouer */
  endGame = () => {
    Game.title.textContent = `c'est gagner pour le jouer ${this.player}`;
    this.isFinish = true;
    Game.showMenu();
  };

  /**
   * Gère le clic sur une case du plateau
   * - Premier clic : sélectionne la pièce du joueur (dont c'est le tour) sur la case cliquée
   * - Deuxième clic : tente de déplacer la pièce sélectionnée vers la case cliquée
   * En cas de succès, passe au tour suivant et réinitialise la prise en passant
   * Bloque toute action si une promotion de pion est en attente
   * @param {number} i ligne de la case cliquée
   * @param {number} y colonne de la case cliquée
   */
  play = (i, y) => {
    /* Si la partie est terminée, on ignore tous les clics */
    if (this.isFinish) return;

    /* Si un pion attend d'être promu, on bloque les clics jusqu'à ce que le joueur choisisse une pièce */
    if (this.promotePawn !== null) return;

    /* Sélectionne une pièce */
    if (this.board[i][y] !== null && this.board[i][y].color === this.player)
      return this.selectPiece(i, y);

    /* Déplacer la pièce sélectionnée vers la case cliquée */
    if (!this.selectedPiece.move(i, y)) return;

    /* Déplacement réussi : désélectionne la pièce et met à jour l'affichage */
    this.selectedPiece = null;
    this.selectedCase.classList.remove("selected");
    this.selectedCase = null;
    Board.reload();

    /* Vérifie si l'adversaire est en échec et mat */
    if (this.checkMate()) return this.endGame();

    /* Passe au tour d'après et réinitialise la prise en passant */
    this.turnSwitch();
    Pawn.resetPassant(this.player);
  };

  /* Sélectionne ou déselectionne une pièce sur le plateau */
  selectPiece = (line, column) => {
    this.selectedPiece = this.board[line][column];
    if (this.selectedCase) {
      this.selectedCase.classList.remove("selected");
      this.selectedCase = null;
    }
    this.selectedCase = Board.html[line][column];
    this.selectedCase.classList.add("selected");
  };

  /**
   * Gestion des tours (prochain joueur qui joue)
   * Appelée après chaque coup valide
   */
  turnSwitch = () => {
    if (this.player == "w") {
      this.player = "b";
    } else {
      this.player = "w";
    }
  };

  /**
   * Méthode qui désactive tous les clics du plateau afin que les joueurs ne puissent plus interargir avec l'échiquier une fois la partie terminée
   */
  dispose() {
    Board.unClick();
  }
}
