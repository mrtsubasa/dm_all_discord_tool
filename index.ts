import { Client } from 'discord.js-selfbot-v13';
import fs from "fs"
import path from "path";
import readline from "readline"
import { stdin as input, stdout as output } from "process";
import chalk from "chalk";
const config = {
	multiple_token: false,
	tokens: [],
    use_capmonster: false,
	capmonster_key: null,
	join_server: false,
    server_invite: null,
    message: null,
    server_id: null,
}

async function script_load() {
    console.clear();
    const load_ascii = fs.readFileSync(path.join(process.cwd(), "Assets/Ascii_art/load.txt"), 'utf8');
    console.log(chalk.blueBright("====================================="));
    console.log(chalk.blue(load_ascii));
    console.log(chalk.blueBright("====================================="));
    console.log(chalk.blue(`
    ┌───────────────────────────────────────────────────┐
    │               DISCORD DM ALL TOOL                  │
    │   Developed by 1tsubasa [github.com/mrtsubasa]   │
    └───────────────────────────────────────────────────┘
        `));
    console.log(chalk.blueBright("===================================="));
    console.log(chalk.cyan(">> Starting Dm All Tool . . ."));

    const rl = readline.createInterface({ input, output });

    const answerMultipleToken = await askQuestion(rl, chalk.cyan("Do you want to use multiple token for the dm all (y/n)?"));
    if (answerMultipleToken.toLowerCase() === 'y') {
        config.multiple_token = true;
        console.log(chalk.green("✓ Multiple tokens mode activated"));

        const answerTokensFile = await askQuestion(rl, chalk.cyan("You want to use a tokens.txt file (y/n) ? "));
        if (answerTokensFile.toLowerCase() === 'y') {
            const tokensPath = path.join(process.cwd(), 'Config/Multiple_tokens/tokens.txt');
            if (fs.existsSync(tokensPath)) {
                const tokens = fs.readFileSync(tokensPath, 'utf-8').split('\n').map(token => token.trim()).filter(token => token.length > 0);
                config.tokens = tokens;
                console.log(chalk.green(`✓ Loaded ${tokens.length} tokens from tokens.txt`));
            } else {
                console.log(chalk.red("✗ tokens.txt file not found in Config/Multiple_tokens/"));
                process.exit(1);
            }
        } else {
            const tokensInput = await askQuestion(rl, chalk.cyan("Please enter your tokens separated by commas: "));
            const tokens = tokensInput.split(',').map(token => token.trim()).filter(token => token.length > 0);
            config.tokens = tokens;
            console.log(chalk.green(`✓ Loaded ${tokens.length} tokens from input`));
        }

        const answerCapmonster = await askQuestion(rl, chalk.cyan("Do you want to use capmonster (y/n)? "));
        if (answerCapmonster.toLowerCase() === 'y') {
            config.use_capmonster = true;
            const capmonsterKey = await askQuestion(rl, chalk.cyan("Please enter your capmonster key: "));
            config.capmonster_key = capmonsterKey.trim();
            console.log(chalk.green("✓ Capmonster key set"));
        } else {
            config.use_capmonster = false;
            console.log(chalk.yellow("✗ Capmonster not used"));
        }

        const answerJoinServer = await askQuestion(rl, chalk.cyan("Do you want to join the server before sending the dms (y/n)? "));
        if (answerJoinServer.toLowerCase() === 'y') {
            config.join_server = true;
            const serverInvite = await askQuestion(rl, chalk.cyan("Please enter the server invite link: "));
            config.server_invite = serverInvite.trim();
            console.log(chalk.green("✓ Server invite set"));
        } else {
            config.join_server = false;
            console.log(chalk.yellow("✗ Not joining server"));
        }
        const guildId = await askQuestion(rl, chalk.cyan("Give me the server id to dm all members: "));
        config.server_id = guildId.trim();
        console.log(chalk.green("✓ Server id set to " + config.server_id));
        const message = await askQuestion(rl, chalk.cyan("Please enter the message you want to send to all members of the server: "));
        config.message = message.trim();
        console.log(chalk.green("✓ Message set to " + config.message));
    } else {
        config.multiple_token = false;
        console.log(chalk.yellow("✗ Single token mode"));
        const token = await askQuestion(rl, chalk.cyan("Please enter your token: "));
        config.tokens = [token.trim()];
        console.log(chalk.green("✓ Token loaded"));

        const answerJoinServer = await askQuestion(rl, chalk.cyan("Do you want to join the server before sending the dms (y/n)? "));
        if (answerJoinServer.toLowerCase() === 'y') {
            config.join_server = true;
            const serverInvite = await askQuestion(rl, chalk.cyan("Please enter the server invite link: "));
            config.server_invite = serverInvite.trim();
            console.log(chalk.green("✓ Server invite set"));
        } else {
            config.join_server = false;
            console.log(chalk.yellow("✗ Not joining server"));
        }
        const capmonster = await askQuestion(rl, chalk.cyan("Do you want to use capmonster (y/n)? "));
        if (capmonster.toLowerCase() === 'y') {
            config.use_capmonster = true;
            const capmonsterKey = await askQuestion(rl, chalk.cyan("Please enter your capmonster key: "));
            config.capmonster_key = capmonsterKey.trim();
            console.log(chalk.green("✓ Capmonster key set"));
        } else {
            config.use_capmonster = false;
            console.log(chalk.yellow("✗ Capmonster not used"));
        }
        const guildId = await askQuestion(rl, chalk.cyan("Give me the server id to dm all members: "));
        config.server_id = guildId.trim();
        console.log(chalk.green("✓ Server id set to " + config.server_id));
        const message = await askQuestion(rl, chalk.cyan("Please enter the message you want to send to all members of the server: "));
        config.message = message.trim();
        console.log(chalk.green("✓ Message set to " + config.message));
    }

    console.log(chalk.blueBright("===================================="));
    console.log(chalk.green("✓ Configuration complete. Starting the DM all process..."));
    console.log(chalk.blueBright("===================================="));
    rl.close();

    if (config.multiple_token) {
       await start_dmall_multiple();
    } else {
     await   start_dmall_single();
    }
}

function askQuestion(rl:any, question:any) {
    return new Promise((resolve) => {
        rl.question(question, (answer:any) => {
            resolve(answer);
        });
    });
}


async function start_dmall_multiple() {
    for (const token of config.tokens) {
        const client = new Client();
        await client.login(token);
        client.on('ready', async () => {
            console.log(chalk.green(`✓ Logged in as ${client.user?.tag}`));
            if (config.join_server && config.server_invite) {
                try {
                    if (config.use_capmonster) {
                        try {
                            const taskData = {
                                clientKey: config.capmonster_key,
                                task: {
                                    type: "HCaptchaTaskProxyless",
                                    websiteURL: "https://discord.com/channels/@me",
                                    websiteKey: ""
                                }
                            };

                            const response = await fetch("https://api.capmonster.cloud/createTask", {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json'
                                },
                                body: JSON.stringify(taskData)
                            });

                            if (!response.ok) {
                                throw new Error(`CapMonster API error: ${response.statusText}`);
                            }

                            const result = await response.json();
                            if (!result.taskId) {
                                throw new Error("CapMonster taskId not found in response");
                            }

                            console.log(chalk.green(`✓ CapMonster task ID: ${result.taskId}`));
                            let taskId = result.taskId;

                            // Attendre que le captcha soit résolu
                            let getResult;
                            let getResultJson;
                            let attempts = 0;
                            const maxAttempts = 6; // 6 tentatives (30 secondes max)

                            while (attempts < maxAttempts) {
                                await new Promise(r => setTimeout(r, 5000)); // Attendre 5 secondes
                                attempts++;

                                getResult = await fetch("https://api.capmonster.cloud/getTaskResult", {
                                    method: 'POST',
                                    headers: {
                                        'Content-Type': 'application/json'
                                    },
                                    body: JSON.stringify({
                                        clientKey: config.capmonster_key,
                                        taskId: taskId
                                    })
                                });

                                getResultJson = await getResult.json();

                                if (getResultJson.status === "ready") {
                                    const captchaToken = getResultJson.solution?.gRecaptchaResponse;
                                    if (!captchaToken) {
                                        throw new Error("CapMonster returned no captcha token");
                                    }
                                    console.log(chalk.green(`✓ Captcha solved successfully: ${captchaToken}`));
                                    break;
                                } else if (getResultJson.status === "processing") {
                                    console.log(chalk.yellow(`⌛ Waiting for CapMonster to solve the captcha... (Attempt ${attempts}/${maxAttempts})`));
                                } else {
                                    throw new Error(`CapMonster error: ${getResultJson.errorText || "Unknown error"}`);
                                }
                            }

                            if (attempts >= maxAttempts) {
                                throw new Error("CapMonster failed to solve the captcha in time");
                            }

                            // Utiliser le token captcha pour rejoindre le serveur
                            await client.fetchInvite(config.server_invite).then(async (invite) => {
                                await client.acceptInvite(invite.code);
                                console.log(chalk.green(`✓ Joined server with invite ${config.server_invite}`));
                                await main(client)
                            }).catch((e) => {
                                console.log(chalk.red(`✗ Failed to join server with invite ${config.server_invite}: ${e}`));
                            });
                        } catch (e) {
                            console.log(chalk.red(`✗ CapMonster error: ${e.message}`));
                        }
                    }
                    else {
                        await client.fetchInvite(config.server_invite).then(async (invite) => {
                            await client.acceptInvite(invite.code);
                            console.log(chalk.green(`✓ Joined server with invite ${config.server_invite}`));
                            await main(client)
                        }).catch((e) => {
                            console.log(chalk.red(`✗ Failed to join server with invite ${config.server_invite}: ${e}`));
                        });
                    }
                } catch (e) {
                    console.log(chalk.red(`✗ Failed to join server with invite ${config.server_invite}: ${e}`));
                }
            } else {
            //     get the server
                if (config.server_id) {
                    try {

                        console.log(chalk.blue("→ Fetching server " + config.server_id));
                        await main(client)
            }catch (e) {
                        console.log(chalk.red(`✗ Failed to fetch server with id ${config.server_id}: ${e}`))
                    }
                    } else {
                        console.log(chalk.red("✗ No server id provided"));
                }
                    }
        })
    }
}

async function start_dmall_single() {
    const client = new Client();
    await client.login(config.tokens[0]);
    client.on('ready', async () => {
        console.log(chalk.green(`✓ Logged in as ${client.user?.tag}`));
    })
    if (config.join_server && config.server_invite) {
        try {
            if (config.use_capmonster) {
                try {
                    const taskData = {
                        clientKey: config.capmonster_key,
                        task: {
                            type: "HCaptchaTaskProxyless",
                            websiteURL: "https://discord.com/channels/@me",
                            websiteKey: ""
                        }
                    };

                    const response = await fetch("https://api.capmonster.cloud/createTask", {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(taskData)
                    });

                    if (!response.ok) {
                        throw new Error(`CapMonster API error: ${response.statusText}`);
                    }

                    const result = await response.json();
                    if (!result.taskId) {
                        throw new Error("CapMonster taskId not found in response");
                    }

                    console.log(chalk.green(`✓ CapMonster task ID: ${result.taskId}`));
                    let taskId = result.taskId;

                    // Attendre que le captcha soit résolu
                    let getResult;
                    let getResultJson;
                    let attempts = 0;
                    const maxAttempts = 6; // 6 tentatives (30 secondes max)

                    while (attempts < maxAttempts) {
                        await new Promise(r => setTimeout(r, 5000)); // Attendre 5 secondes
                        attempts++;

                        getResult = await fetch("https://api.capmonster.cloud/getTaskResult", {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                clientKey: config.capmonster_key,
                                taskId: taskId
                            })
                        });

                        getResultJson = await getResult.json();

                        if (getResultJson.status === "ready") {
                            const captchaToken = getResultJson.solution?.gRecaptchaResponse;
                            if (!captchaToken) {
                                throw new Error("CapMonster returned no captcha token");
                            }
                            console.log(chalk.green(`✓ Captcha solved successfully: ${captchaToken}`));
                            break;
                        } else if (getResultJson.status === "processing") {
                            console.log(chalk.yellow(`⌛ Waiting for CapMonster to solve the captcha... (Attempt ${attempts}/${maxAttempts})`));
                        } else {
                            throw new Error(`CapMonster error: ${getResultJson.errorText || "Unknown error"}`);
                        }
                    }

                    if (attempts >= maxAttempts) {
                        throw new Error("CapMonster failed to solve the captcha in time");
                    }

                    // Utiliser le token captcha pour rejoindre le serveur
                    await client.fetchInvite(config.server_invite).then(async (invite) => {
                        await client.acceptInvite(invite.code);
                        console.log(chalk.green(`✓ Joined server with invite ${config.server_invite}`));


                       await main(client)
                    }).catch((e) => {
                        console.log(chalk.red(`✗ Failed to join server with invite ${config.server_invite}: ${e}`));
                    });
                } catch (e) {
                    console.log(chalk.red(`✗ CapMonster error: ${e.message}`));
                }
            }

        } catch (e) {
            console.log(chalk.red(`✗ Failed to join server with invite ${config.server_invite}: ${e}`));
        }
    } else {
        // get the server from the id
        if (config.server_id) {
            try {
                console.log(chalk.blue("→ Fetching server " + config.server_id));
                await main(client)
            } catch (e) {
                console.log(chalk.red(`✗ Failed to fetch invite ${config.server_invite}: ${e}`))
            } }
    }
}

async function main(client: Client) {
    const guild = client.guilds.cache.get(config.server_id!);
    if (!guild) {
        console.log(chalk.red(`✗ Server with ID ${config.server_id} not found`));
        return;
    }

//   get random members of the member.values
    await guild.members.fetch();
    const members = guild.members.cache.filter(member => !member.user.bot && member.user.id !== client.user?.id);
    console.log(chalk.blue(`→ Starting to send messages to members of server ${guild.name}`));
    console.log(chalk.blue(`→ Fetched ${members.size} members from server ${guild.name}`));
    for (const member of members.values()) {
        await sendMessagesWithDelay(member, config.message);
        // Random delay between 10 and 30 seconds
      let randomDelay = Math.floor(Math.random() * (30000 - 10000 + 1)) + 10000;
        console.log(chalk.blue(`→ Waiting for ${randomDelay / 1000} seconds before sending the next message...`));
        await new Promise(r => setTimeout(r, randomDelay));
    }
    console.log(chalk.green(`✓ Finished sending messages to members of server ${guild.name}`));
    process.exit(0);
}

async function sendMessagesWithDelay(member: any, message: any, delay: number = 5000) {
    try {
        console.log(chalk.blue(`→ Sending message to ${member.user.tag} [${member.id}]`));
        await member.send(message);
        console.log(chalk.green(`✓ Sent message to ${member.user.tag}`));
    } catch (e) {
        console.log(chalk.red(`✗ Failed to send message to ${member.user.tag}: ${e}`));
    }
}


await script_load();
