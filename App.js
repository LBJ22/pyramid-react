import './App.css';
import { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRightLong } from '@fortawesome/free-solid-svg-icons';

function App() {

  // define variables
  const [startGame, setStartGame] = useState(false);          // boolean for starting the game
  const [pyramidGrid, setPyramidGrid] = useState([]);         // array for thre pyramid
  const [deck, setDeck] = useState([]);                       // deck
  const [stack, setStack] = useState([]);                     // stack
  const [firstCard, setFirstCard] = useState(null);           // first card selected
  const [numCyclesOfDeck, setNumCyclesOfDeck] = useState(0);  // number of cycles through the deck
  const [numCardsCleared, setNumCardsCleared] = useState(0);  // num cards cleared from pyramid









  // define functions
  const getCardName = (value) => {
    // given a number, returns the card name corresponding to that number

    switch (value) {
      case 1:
        return 'ace';
      case 11:
        return 'jack';
      case 12:
        return 'queen';
      case 13:
        return 'king';
      default:
        return `${value}`;
    }
  }

  const handleStartClick = () => {
    // handle start button click

    const suitNames = ['spades', 'diamonds', 'clubs', 'hearts'];      // suit names
    let deck = [];    // tmp deck array

    // fill deck with cards
    for (let i = 0; i < suitNames.length; i++) {
      for (let val = 1; val < 14; val++) {
        deck.push({
          suit : suitNames[i],
          value : val,
          name : getCardName(val),
          location : null,
          img : `/-${suitNames[i]}-${getCardName(val)}.png`,
          border : "1px solid grey"
        });
      }
    }

    // randomise deck
    for (let i = deck.length-1; i > 0; i--) {
      const g = Math.floor(Math.random() * (i+1));
      [deck[i], deck[g]] = [deck[g], deck[i]];      // swap
    }

    // assign cards to pyramidGrid
    let tmpPyramidGrid = [];            // tmp pyramid array
    for (let r = 0; r < 7; r++) {
      let tmpRow = [];                  // tmp row array
      for (let c = 0; c < r + 1; c++) {
        let tmpCard = deck.shift();     // take first card from deck
        tmpCard.location = [r, c];      // set location [row, col]
        tmpRow.push(tmpCard);           // add card to row
      }
      tmpPyramidGrid.push(tmpRow);      // add row to pyramid
    }

    // assign location of "deck" to remaining cards in the deck
    for (let i = 0; i < deck.length; i++) {
      deck[i].location = "deck";
    }

    setPyramidGrid(tmpPyramidGrid);     // set pyramid grid
    setDeck(deck);                      // set deck
    setStack([]);                       // refresh stack
    setStartGame(true);                 // set start game to true
    setFirstCard(null);                 // refresh first card
    setNumCardsCleared(0);              // refresh num cards cleared
    setNumCyclesOfDeck(0);              // refresh num cycles of deck
  }

  const cardIsEligible = (rowIndex, colIndex) => {

    if (rowIndex === 6) {
      return true;        // card is on bottom row
    } 

    // are both cards in front null?
    return pyramidGrid[rowIndex+1][colIndex] === null && pyramidGrid[rowIndex+1][colIndex + 1] === null;
  }

  const handlePyramidCardClick = (rowIndex, colIndex) => {
    // check if card is eligible to be used
    if (cardIsEligible(rowIndex, colIndex)) {
      handleCardClick({...pyramidGrid[rowIndex][colIndex]});    // generic handle card function
    }
  }

  const handleCardClick = (card) => {
    // if card is a king and first card not filled yet
    if (card.name === "king" && firstCard === null) {
      removeCard(card.location);    // remove card
    }
    else if (firstCard === null) {
      // highlight border of this card  
      card.border = "3px solid yellow";
      if (card.location === "deck") {
        let tmpDeck = [...deck];    // tmp deck array
        tmpDeck[0] = card;          // edit top card
        setDeck(tmpDeck);           // set deck 
      }
      else if (card.location === "stack") {
        let tmpStack = [...stack];  // tmp stack array
        tmpStack[0] = card;         // edit top card  
        setStack(tmpStack);         // set stack
      }
      else {
        let tmpPyramidGrid = [...pyramidGrid];    // tmp pyramid grid array
        tmpPyramidGrid[card.location[0]][card.location[1]] = card;  // edit card
        setPyramidGrid(tmpPyramidGrid);           // set pyramid grid
      }
      // first card not filled - set it to this card
      setFirstCard(card);
    } else {
      // first card already filled - compare cards
      if (card.location === "deck" && card.value === firstCard.value && card.suit === firstCard.suit) {
        // deck clicked twice - move card to stack
        moveDeckToStack();
      }
      else if (card.value + firstCard.value === 13) {
        removeCard(firstCard.location);
        removeCard(card.location);
      } 
      else {
        alert("card values do not add up to 13");
        // remove any yellow borders from firstCard - depending on location
        if (firstCard.location === "deck") {
          let tmpDeck = [...deck];
          tmpDeck[0].border = "1px solid grey";
          setDeck(tmpDeck);
        }
        else if (firstCard.location === "stack") {
          let tmpStack = [...stack];
          tmpStack[0].border = "1px solid grey";
          setStack(tmpStack);
        } else {
          let tmpPyramidGrid = [...pyramidGrid];
          tmpPyramidGrid[firstCard.location[0]][firstCard.location[1]].border = "1px solid grey";
          setPyramidGrid(tmpPyramidGrid);
        }
      }
      setFirstCard(null);
    }
  }

  const removeCard = (location) => {
    // remove card from it's location
    if (location === "deck") {
      let tmpDeck = [...deck];      // tmp deck array
      tmpDeck = tmpDeck.slice(1,);  // remove top card from deck
      setDeck(tmpDeck);             // set deck
    } 
    else if (location === "stack") {
      let tmpStack = [...stack];      // tmp stack array
      tmpStack = tmpStack.slice(1,);  // remove top card from stack
      setStack(tmpStack);             // set stack
    } 
    else {
      let tmpPyramidGrid = [...pyramidGrid];            // tmp pyramid grid array
      tmpPyramidGrid[location[0]][location[1]] = null;  // set card location to null
      setNumCardsCleared((prev) => prev + 1);           // increment num cards cleared
      setPyramidGrid(tmpPyramidGrid);                   // set pyramid grid
    }
  }

  const moveDeckToStack = () => {
    // moves top card from deck to stack and change location value of card

    let tmpDeck = [...deck];    // tmp deck array
    let tmpStack = [...stack];  // tmp stack array

    let topOfDeck = tmpDeck.shift();      // take card from top of deck
    topOfDeck.location = "stack";         // change location
    topOfDeck.border = "1px solid grey";  // change border
    tmpStack.unshift(topOfDeck);          // add to top of stack

    setDeck(tmpDeck);     // set deck
    setStack(tmpStack);   // set stack
  }

  const moveStackToDeck = () => {
    // takes all the cards from the stack and adds them back to the deck
    // this only happens when deck is empty
    
    let tmpStack = [...stack];    // tmp stack array
    let tmpDeck = [...deck];      // tmp deck array

    while (tmpStack.length) {
      let bottomOfStack = tmpStack.pop();   // take last card from stack
      bottomOfStack.location = "deck";      // change location to deck
      tmpDeck.push(bottomOfStack);          // add card to deck
    }

    setNumCyclesOfDeck((prev) => prev + 1); // inc. num cycles of deck

    setStack([]);       // set stack
    setDeck(tmpDeck);   // set deck
  }

  const handleDeckClick = () => {
    // function for handling when deck is clicked by user

    if (deck.length) {
      let topOfDeck = {...deck[0]};   // take top card of deck
      handleCardClick(topOfDeck);     // process the card
    } else {  
      moveStackToDeck();              // move stack to deck
    }
  }

  const handleStackClick = () => {
    // handle when user clicks stack, only runs when stack is not empty

    let topOfStack = {...stack[0]};
    handleCardClick(topOfStack);
  }













  // use effects
  useEffect(() => {
    console.log("pyramid");
    console.log(pyramidGrid);
    console.log("deck");
    console.log(deck);
  }, [startGame]);

  useEffect(() => {
    if (numCardsCleared === 28) {
      alert("Congrats! You've cleared the pyramid");
      setStartGame(false);
    }
    console.log("numCardsCleared");
    console.log(numCardsCleared);
  }, [numCardsCleared]);

  useEffect(() => {
    if (numCyclesOfDeck === 2) {
      alert("You are only allowed 1 more cycle of the deck");
    } else if (numCyclesOfDeck === 3) {
      alert("Game over: You have cycled through the deck 3 times");
      setStartGame(false);
    }
  }, [numCyclesOfDeck])




  



  if (!startGame) {
    return (
      <div className="App">
        <h1>Pyramid Solitaire</h1>
        <button onClick={handleStartClick}> Start </button>
      </div>
    )
  }

  return (
    <div className="App">
      <div className="pyramidContainer">
        {pyramidGrid && pyramidGrid.map((row, rowIndex) => (
          <div className="pyramidRow" key={rowIndex}> 
            {row.map((card, colIndex) => (
              <div 
              className="card" 
              key={colIndex} 
              style={{transform : `translate(0, calc(-${rowIndex} * 60px))`, border : card ? card.border : "none", opacity : card === null ? "0" : "1", zIndex : card === null ? "-1" : "auto"}}
              onClick={card !== null ? () => handlePyramidCardClick(rowIndex, colIndex) : null}>
                {card !== null ? <img src={`${card.img}`}></img> : card}
              </div>
            ))}
          </div>
        )) 
        }
      </div>
      <div className="deckStackContainer">
        <div
        className="card"
        id="deck"
        style={!deck.length ? {border : "3px solid lightblue", backgroundColor : "transparent"} : {border : `${deck[0].border}`}}
        onClick={handleDeckClick}>
          {deck.length ? <img src={`${deck[0].img}`}></img> : null}
        </div>
        
        <FontAwesomeIcon
        icon={faArrowRightLong}
        inverse
        size='2xl'
        onClick={deck.length ? moveDeckToStack : null}
        id="arrow" />
        
        <div
        className="card"
        id="stack"
        style={!stack.length ? {border : "3px solid lightblue", backgroundColor : "transparent"} : {border : `${stack[0].border}`}}
        onClick={stack.length ? handleStackClick : null}>
          {stack.length ? <img src={`${stack[0].img}`}></img> : null}
        </div>
      </div>
    </div>
  );
}

export default App;