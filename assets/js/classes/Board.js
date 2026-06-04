import Game from "./Game.js";

/**
 * Classe de type statique gérant le plateau d'échecs côté interface (HTML)
 * Gère l'appel du DOM, l'affichage des pièces et les événements clic
 */
export default class Board {
  static currentListener = [];
  static html = [];

  /**
   * Initialise le clic sur toutes les cases du plateau
   * Chaque clic appelle le callback avec les coordonnées (ligne, colonne) de la case
   * Stocke les listeners dans Board.currentListener grâce à Board.click() pour pouvoir les supprimer par la suite
   * @param {function} callback
   */
  static click = (callback) => {
    for (let i = 0; i < Board.html.length; i++) {
      for (let y = 0; y < Board.html.length; y++) {
        Board.currentListener.push(() => callback(i, y));

        Board.html[i][y].addEventListener(
          "click",
          Board.currentListener[Board.currentListener.length - 1],
        );
      }
    }
  };

  /**
   * Initialiser le tableau HTML en récupérant les éléments via le DOM
   */
  static init = () => {
    var temp = document.getElementsByClassName("btn");

    /* Regroupe les éléments par ligne de 8 pour former le tableau Board.html */
    var line = [];
    for (let i = 0; i < temp.length; i++) {
      line.push(temp[i]);

      /* Tous les 8 éléments la ligne est mise dans Board.html */
      if ((i + 1) % 8 == 0) {
        Board.html.push(line);
        line = [];
      }
    }
  };

  /**
   * Mise à jour de l'affichage du plateau et des pièces
   * @param {Array} board
   */
  static reload = (board) => {
    /* Si aucun plateau n'est passé en paramètre, utilisation du plateau de la partie en cours */
    if (!board) {
      board = Game.current.board;
    }

    for (let i = 0; i < board.length; i++) {
      for (let y = 0; y < board.length; y++) {
        if (board[i][y] != null) {
          /* La case contient une pièce : affichage de son image */
          Board.html[i][y].innerHTML =
            `<img src="assets/img/${board[i][y].symbole}${board[i][y].color}.png" alt=""></img>`;
        } else {
          /* La case est vide : suppression du contenu HTML pour que la case apparaisse vide */
          Board.html[i][y].innerHTML = "";
        }
      }
    }
  };

  /**
   * Désactive les clics du plateau en parcourant toutes les cases et en supprimant les listener sauvegardés dans Board.currentListener
   * shift() supprime le premier élèment du tableau
   * @param {function} callback
   */
  static unClick = (callback) => {
    for (let i = 0; i < Board.html.length; i++) {
      for (let y = 0; y < Board.html.length; y++) {
        Board.html[i][y].removeEventListener("click", Board.currentListener[0]);
        Board.currentListener.shift();
      }
    }
  };

  /* Ajoute temporairement la classe "wrong" à une case pour signaler un mouvement invalide */
  static wrong = (line, column) => {
    Board.html[line][column].classList.add("wrong");

    setTimeout(() => {
      Board.html[line][column].classList.remove("wrong");
    }, 1000);
  };
}
