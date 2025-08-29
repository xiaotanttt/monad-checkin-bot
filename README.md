# Monad Daily Check-in Bot

This is a simple Node.js bot to automate the daily check-in process on a Monad smart contract.

It reads multiple private keys and proxies from configuration files and performs the check-in action for each account, using a randomly selected proxy for each transaction.

## Features

- **Batch Check-in**: Handles multiple accounts from a single file.
- **Proxy Support**: Uses a pool of proxies to rotate IP addresses for each transaction.
- **Configurable**: Private keys and proxies are managed in external files, not in the code.
- **Robust**: Uses `ethers.js` for reliable blockchain interaction.

## Project Structure

```
monad-checkin-bot/
├── src/
│   └── monad_checkin.js    # The main bot script
├── config/
│   ├── private_keys.txt    # Your private keys (ignored by git)
│   └── proxies.txt         # Your proxies (ignored by git)
│   ├── private_keys.example.txt # Example private keys file
│   └── proxies.example.txt      # Example proxies file
├── .gitignore                # Specifies files for Git to ignore
├── package.json              # Project dependencies
└── README.md                 # This file
```

## Installation

1.  **Clone the repository (or download the files):**
    ```bash
    git clone https://github.com/xiaotanttt/monad-checkin-bot
    cd monad-checkin-bot
    ```

2.  **Install dependencies:**
    Make sure you have [Node.js](https://nodejs.org/) installed. Then run:
    ```bash
    npm install
    ```

## Configuration

Before running the bot, you need to configure your accounts and proxies.

1.  **Set up Private Keys:**
    - Rename or copy `config/private_keys.example.txt` to `config/private_keys.txt`.
    - Open `config/private_keys.txt` and add your wallet private keys, one per line. **Do not add the `0x` prefix.**

    ```
    # config/private_keys.txt
    aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
    bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
    ```

2.  **Set up Proxies:**
    - Rename or copy `config/proxies.example.txt` to `config/proxies.txt`.
    - Open `config/proxies.txt` and add your proxies, one per line, in the format `http://user:pass@host:port`.

    ```
    # config/proxies.txt
    http://user1:pass1@host1:port1
    http://user2:pass2@host2:port2
    ```

## Usage

Once configured, you can run the bot from the project's root directory (`monad-checkin-bot/`):

```bash
node src/monad_checkin.js
```

The bot will then iterate through each private key and perform the check-in transaction using a random proxy from your list.
