// Auth

const lmnopololo16 = async (authOut, wslink) => {
  // authOut has kind, idToken, expiresIn, and isNewUser
  // we care about the idToken
  const jwt = authOut.idToken;

  // Prepare command
  const authCommand = {
    "t": "d",
    "d": {
      "r": 2,
      "a": "auth",
      "b": {
        "cred": jwt
      }
    }
  };

  // Open WebSocket
  // wslink takes the form wss://s-gke-usc1-nssi4-60.firebaseio.com/.ws?v=X&p=X:XXXXXXXXXXXX:web:XXXXXXXXXXXXXXXXXXXXXX&ns=blooket-2036
  const ws = new WebSocket(wslink);
  ws.onerror = console.error;

  // We receive a response after auth, so we save it
  let user;
  let uguard = new Promise((res) => {
    ws.onmessage = (m) => {
      console.log(m)

      let json = m.data;
      let body = JSON.parse(json);
      console.warn(body.d.b.d.auth);
      try {
        user = body.d.b.d.auth;
        res();
      } catch (e) { console.error(e) };
    };
  });

  // User has the important fields name, id, & user_id

  // Authenticate
  let authGuard = new Promise((res) => {
    ws.onopen = () => {
      ws.send(JSON.stringify(authCommand));
      res()
    }
  });

  await authGuard;
  await uguard;

  ws.onmessage = console.log;

  // Make sure to poll every so often
  setInterval(() => ws.send(""), 15000);

  return Promise.resolve({
    ws,
    user,
    setCr(to) {
      const command = {
        "t": "d",
        "d": {
          "r": 25,
          "a": "p",
          "b": {
            "p": `/${this.user.id}/c/${this.user.name}`,
            "d": {
              "b": "Penguin",
              "cr": to,
              "p": "hahahaflowers" + "ha\n".repeat(19971984)
            }
          }
        }
      };

      this.ws.send(JSON.stringify(command));

      return this;
    }
  })
};