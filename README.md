# JobPortal

---

## Generate Random Key

``` bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## Errors

- ERROR: querySrv ECONNREFUSED

    latest version of Node.js, aplicar dns desde la app [revisar aquí](https://stackoverflow.com/questions/79875229/mongodb-connection-failed-error-querysrv-econnrefused)

``` bash
import dns from "node:dns/promises";   
dns.setServers(["1.1.1.1", "1.0.0.1"]); 
```
