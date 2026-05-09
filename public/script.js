const chatBox =
document.getElementById("chatBox");

const userInput =
document.getElementById("userInput");

function addMessage(text, sender){

  const msg =
  document.createElement("div");

  msg.classList.add(
    "message",
    sender
  );

  msg.innerHTML = text;

  chatBox.appendChild(msg);

  chatBox.scrollTop =
  chatBox.scrollHeight;

}

function showTyping(){

  const typing =
  document.createElement("div");

  typing.classList.add("typing");

  typing.id = "typing";

  typing.innerHTML = `
    <span></span>
    <span></span>
    <span></span>
  `;

  chatBox.appendChild(typing);

  chatBox.scrollTop =
  chatBox.scrollHeight;

}

function removeTyping(){

  const typing =
  document.getElementById("typing");

  if(typing){
    typing.remove();
  }

}

async function sendMessage(){

  const message =
  userInput.value.trim();

  if(message === "") return;

  addMessage(message, "user");

  userInput.value = "";

  showTyping();

  try{

    const response =
    await fetch("/api/chat", {

      method:"POST",

      headers:{
        "Content-Type":
        "application/json"
      },

      body: JSON.stringify({
        message
      })

    });

    const data =
    await response.json();

    removeTyping();

    addMessage(
      data.reply,
      "bot"
    );

  }catch(error){

    removeTyping();

    addMessage(
      "Server error 😢",
      "bot"
    );

    console.log(error);

  }

}

userInput.addEventListener(
"keypress",
function(e){

  if(e.key === "Enter"){
    sendMessage();
  }

});
