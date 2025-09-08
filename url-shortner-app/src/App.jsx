import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Container,
  CssBaseline,
  AppBar,
  Toolbar,
  Paper,
  Grid,
  Link,
  IconButton,
  Tooltip,
} from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import BarChartIcon from "@mui/icons-material/BarChart";
import AddLinkIcon from "@mui/icons-material/AddLink";

// A simple, reusable logger function to be used throughout the app.
// In a real app, you would import this from your logger.js file.
// For now, we are assuming it's available. A placeholder is used.
const Log = (level, message, details = {}) => {
  console.log(`[${level.toUpperCase()}] ${message}`, details);
  // In a real scenario, this would call your logging middleware API.
  // Example: `import { Log } from './logger';`
};

// A simple dark theme using Material-UI for a modern look.
const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#90caf9",
    },
    background: {
      default: "#121212",
      paper: "#1e1e1e",
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
});

// Main Application Component
export default function App() {
  // State to manage which page is currently visible ('shortener' or 'stats')
  const [page, setPage] = useState("shortener");

  // State to store all the shortened URL data.
  // We use localStorage for simple persistence across browser sessions.
  const [urls, setUrls] = useState(() => {
    try {
      const savedUrls = localStorage.getItem("shortenedUrls");
      return savedUrls ? JSON.parse(savedUrls) : [];
    } catch (error) {
      Log("error", "Failed to parse URLs from localStorage", { error });
      return [];
    }
  });

  // Effect to save URLs to localStorage whenever they change.
  useEffect(() => {
    try {
      localStorage.setItem("shortenedUrls", JSON.stringify(urls));
    } catch (error) {
      Log("error", "Failed to save URLs to localStorage", { error });
    }
  }, [urls]);

  // Effect to handle client-side redirection
  useEffect(() => {
    const path = window.location.pathname.slice(1); // Get path and remove leading '/'
    if (path) {
      const urlToRedirect = urls.find((u) => u.shortCode === path);
      if (urlToRedirect) {
        Log("info", "Redirecting short URL", {
          shortCode: path,
          originalUrl: urlToRedirect.originalUrl,
        });

        // Update click stats before redirecting
        const updatedUrls = urls.map((u) =>
          u.shortCode === path
            ? {
                ...u,
                clicks: u.clicks + 1,
                clickHistory: [
                  ...u.clickHistory,
                  { timestamp: new Date().toISOString() },
                ],
              }
            : u
        );
        setUrls(updatedUrls);

        // Redirect to the original URL
        window.location.href = urlToRedirect.originalUrl;
      }
    }
  }, []); // Empty dependency array means this runs only once on mount

  // Function to add a new shortened URL
  const addUrl = (newUrlData) => {
    const existingUrl = urls.find((u) => u.shortCode === newUrlData.shortCode);
    if (existingUrl) {
      Log("warn", "Shortcode collision detected", {
        shortCode: newUrlData.shortCode,
      });
      alert("This custom shortcode already exists. Please choose another one.");
      return;
    }
    const newUrls = [...urls, newUrlData];
    setUrls(newUrls);
    Log("info", "Successfully created a new short URL", {
      shortCode: newUrlData.shortCode,
    });
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <AppBar position="static" color="default" elevation={1}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            URL Shortener
          </Typography>
          <Tooltip title="Shorten a New URL">
            <IconButton
              color={page === "shortener" ? "primary" : "inherit"}
              onClick={() => setPage("shortener")}
            >
              <AddLinkIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="View Statistics">
            <IconButton
              color={page === "stats" ? "primary" : "inherit"}
              onClick={() => setPage("stats")}
            >
              <BarChartIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>
      <Container component="main" maxWidth="md" sx={{ mt: 4, mb: 4 }}>
        {page === "shortener" ? (
          <URLShortenerForm addUrl={addUrl} />
        ) : (
          <URLStatisticsPage urls={urls} />
        )}
      </Container>
    </ThemeProvider>
  );
}

// Component for the URL Shortening Form
function URLShortenerForm({ addUrl }) {
  const [originalUrl, setOriginalUrl] = useState("");
  const [customShortCode, setCustomShortCode] = useState("");
  const [validity, setValidity] = useState(30); // Default validity 30 minutes
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  // Function to generate a random alphanumeric string for the shortcode
  const generateShortCode = (length = 6) => {
    const chars =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "";
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    // Client-side validation
    if (
      !originalUrl ||
      !/^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i.test(originalUrl)
    ) {
      setError("Please enter a valid URL (e.g., https://example.com).");
      Log("error", "Invalid URL format submitted", { url: originalUrl });
      return;
    }

    const shortCode = customShortCode.trim() || generateShortCode();
    const creationDate = new Date();
    const expiryDate = new Date(
      creationDate.getTime() + (validity || 30) * 60000
    );

    const newUrlData = {
      originalUrl,
      shortCode,
      shortUrl: `${window.location.origin}/${shortCode}`,
      creationDate: creationDate.toISOString(),
      expiryDate: expiryDate.toISOString(),
      clicks: 0,
      clickHistory: [],
    };

    addUrl(newUrlData);
    setResult(newUrlData);
    setOriginalUrl(""); // Clear form
    setCustomShortCode("");
  };

  return (
    <Paper elevation={3} sx={{ p: { xs: 2, md: 4 } }}>
      <Typography variant="h4" component="h1" gutterBottom align="center">
        Shorten a Long URL
      </Typography>
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <TextField
          margin="normal"
          required
          fullWidth
          id="originalUrl"
          label="Original URL"
          name="originalUrl"
          autoFocus
          value={originalUrl}
          onChange={(e) => setOriginalUrl(e.target.value)}
          placeholder="https://your-long-url.com/goes-here"
        />
        <TextField
          margin="normal"
          fullWidth
          id="customShortCode"
          label="Custom Shortcode (Optional)"
          name="customShortCode"
          value={customShortCode}
          onChange={(e) => setCustomShortCode(e.target.value)}
          placeholder="e.g., my-link"
        />
        <TextField
          margin="normal"
          fullWidth
          id="validity"
          label="Validity (in minutes, optional)"
          name="validity"
          type="number"
          value={validity}
          onChange={(e) => setValidity(parseInt(e.target.value, 10))}
          placeholder="Defaults to 30 minutes"
        />
        {error && (
          <Typography color="error" align="center" sx={{ mt: 2 }}>
            {error}
          </Typography>
        )}
        <Button
          type="submit"
          fullWidth
          variant="contained"
          sx={{ mt: 3, mb: 2, py: 1.5 }}
        >
          Shorten URL
        </Button>
      </Box>
      {result && <ShortenedUrlResult result={result} />}
    </Paper>
  );
}

// Component to display the result after shortening a URL
function ShortenedUrlResult({ result }) {
  const handleCopy = () => {
    navigator.clipboard
      .writeText(result.shortUrl)
      .then(() =>
        Log("info", "Short URL copied to clipboard", { url: result.shortUrl })
      )
      .catch((err) => Log("error", "Failed to copy URL", { error: err }));
  };

  return (
    <Box mt={4} p={2} sx={{ border: "1px solid #444", borderRadius: 2 }}>
      <Typography variant="h6">Your shortened link:</Typography>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mt: 1 }}>
        <Link href={result.shortUrl} target="_blank" rel="noopener noreferrer">
          {result.shortUrl}
        </Link>
        <Tooltip title="Copy to Clipboard">
          <IconButton onClick={handleCopy} size="small">
            <ContentCopyIcon />
          </IconButton>
        </Tooltip>
      </Box>
      <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
        Expires on: {new Date(result.expiryDate).toLocaleString()}
      </Typography>
    </Box>
  );
}

// Component to display statistics for all shortened URLs
function URLStatisticsPage({ urls }) {
  if (urls.length === 0) {
    return (
      <Typography align="center" variant="h5">
        No URLs have been shortened yet.
      </Typography>
    );
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom align="center">
        URL Statistics
      </Typography>
      <Grid container spacing={3}>
        {urls.map((url, index) => (
          <Grid item xs={12} key={index}>
            <Paper elevation={2} sx={{ p: 2 }}>
              <Typography variant="h6" noWrap title={url.originalUrl}>
                Original:{" "}
                <Link href={url.originalUrl} target="_blank" rel="noopener">
                  {url.originalUrl}
                </Link>
              </Typography>
              <Typography variant="body1" sx={{ mt: 1 }}>
                Short Link:{" "}
                <Link href={url.shortUrl} target="_blank" rel="noopener">
                  {url.shortUrl}
                </Link>
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Created: {new Date(url.creationDate).toLocaleString()} |
                Expires: {new Date(url.expiryDate).toLocaleString()}
              </Typography>
              <Typography variant="body1" sx={{ mt: 2, fontWeight: "bold" }}>
                Total Clicks: {url.clicks}
              </Typography>
              {url.clickHistory.length > 0 && (
                <Box mt={1}>
                  <Typography variant="subtitle2">Click History:</Typography>
                  {url.clickHistory.slice(0, 5).map(
                    (
                      click,
                      i // Show last 5 clicks
                    ) => (
                      <Typography key={i} variant="caption" display="block">
                        - Clicked on{" "}
                        {new Date(click.timestamp).toLocaleString()}
                      </Typography>
                    )
                  )}
                </Box>
              )}
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
