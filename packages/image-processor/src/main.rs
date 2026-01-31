use clap::{Parser, Subcommand};

#[derive(Parser)]
#[command(name = "pin-processor")]
#[command(about = "Intelligently rename Pinterest images using vision LLMs")]
#[command(version)]
struct Cli {
    #[command(subcommand)]
    command: Commands,
}

#[derive(Subcommand)]
enum Commands {
    /// Process images in a directory and rename them based on content
    Process {
        /// Input directory containing images to process
        input_dir: String,

        /// Output directory for renamed images (optional, renames in place if not specified)
        output_dir: Option<String>,

        /// Ollama model to use for image description
        #[arg(long, default_value = "llava")]
        model: String,

        /// Number of concurrent requests to Ollama
        #[arg(long, default_value = "2")]
        concurrency: usize,

        /// Preview renames without executing
        #[arg(long)]
        dry_run: bool,

        /// Prefix for all filenames
        #[arg(long)]
        prefix: Option<String>,

        /// Copy files instead of moving them
        #[arg(long)]
        keep_original: bool,

        /// Ollama API host URL
        #[arg(long, default_value = "http://localhost:11434")]
        ollama_host: String,
    },
}

fn main() {
    let cli = Cli::parse();

    match cli.command {
        Commands::Process {
            input_dir,
            output_dir,
            model,
            concurrency,
            dry_run,
            prefix,
            keep_original,
            ollama_host,
        } => {
            println!("🖼️  Pin Processor");
            println!("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
            println!("Input:       {}", input_dir);
            println!("Output:      {}", output_dir.as_deref().unwrap_or("(in place)"));
            println!("Model:       {}", model);
            println!("Concurrency: {}", concurrency);
            println!("Ollama:      {}", ollama_host);
            if dry_run {
                println!("Mode:        DRY RUN (no changes will be made)");
            }
            if let Some(p) = &prefix {
                println!("Prefix:      {}", p);
            }
            if keep_original {
                println!("Keep orig:   Yes (copy mode)");
            }
            println!("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
            println!();
            println!("⚠️  Image processing not yet implemented.");
            println!("   See Phase 9 in TODO.md for implementation plan.");
        }
    }
}
