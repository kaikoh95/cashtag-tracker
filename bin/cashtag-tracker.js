#!/usr/bin/env node
const { Command } = require('commander');
const chalk = require('chalk');
const fetch = require('node-fetch');

const program = new Command();

program
  .name('cashtag-tracker')
  .description('Track $TICKER mentions across social platforms')
  .version('1.0.0');

program
  .command('track <ticker>')
  .description('Track ticker mentions')
  .option('-h, --hours <number>', 'Hours to look back', '24')
  .option('-p, --platforms <platforms>', 'Platforms (comma-separated)', 'reddit')
  .action(async (ticker, options) => {
    const symbol = ticker.toUpperCase().replace('$', '');
    console.log(chalk.blue(`Tracking $${symbol} mentions...`));
    
    // Reddit public JSON (no auth needed)
    try {
      const query = `${symbol} OR $${symbol}`;
      const url = `https://www.reddit.com/search.json?q=${encodeURIComponent(query)}&limit=25&sort=new`;
      const res = await fetch(url, {
        headers: { 'User-Agent': 'cashtag-tracker/1.0' }
      });
      const data = await res.json();
      
      const posts = data.data?.children || [];
      console.log(chalk.green(`\n✓ Found ${posts.length} mentions on Reddit\n`));
      
      posts.slice(0, 5).forEach((post) => {
        const p = post.data;
        console.log(chalk.bold(p.title));
        console.log(chalk.gray(`r/${p.subreddit} | ${p.ups} upvotes`));
        console.log(chalk.blue(p.url));
        console.log('');
      });
      
      // Simple sentiment (keyword-based)
      const text = posts.map(p => `${p.data.title} ${p.data.selftext}`).join(' ').toLowerCase();
      const positive = (text.match(/buy|bullish|moon|rocket|up|gain|profit/g) || []).length;
      const negative = (text.match(/sell|bearish|dump|down|loss|crash|dead/g) || []).length;
      
      const sentiment = positive > negative ? 'BULLISH 📈' : 
                       negative > positive ? 'BEARISH 📉' : 
                       'NEUTRAL ➖';
      
      console.log(chalk.yellow(`Sentiment: ${sentiment} (${positive} pos / ${negative} neg)`));
    } catch (err) {
      console.error(chalk.red('Error:'), err.message);
    }
  });

program.parse();
