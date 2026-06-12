import express from "express";
import router from "./route";

const app = express();
const port = process.env.PORT || 3000;

const base_url = "excalidraw"
app.use(express.json())
app.use(`/${base_url}`, router)

async function main() {
    app.listen(port, () => {
        console.log(`server running on ${port}`)
    })
}
main()