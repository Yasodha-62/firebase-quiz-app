import type { Question } from '@/lib/types';

export const questionBank: Question[] = [
  {
    id: 1,
    question: "What does HTML stand for?",
    options: ["Hyper Text Markup Language", "Hyperlinks and Text Markup Language", "Home Tool Markup Language", "Hyper Tool Markup Language"],
    correctAnswer: 0,
    explanation: "HTML stands for Hyper Text Markup Language. It's the standard markup language for creating Web pages."
  },
  {
    id: 2,
    question: "Which HTML element is used to specify a header for a document or section?",
    options: ["<head>", "<header>", "<top>", "<h1>"],
    correctAnswer: 1,
    explanation: "The <header> element represents a container for introductory content or a set of navigational links."
  },
  {
    id: 3,
    question: "What is the correct HTML element for inserting a line break?",
    options: ["<lb>", "<break>", "<br>", "<lnbr>"],
    correctAnswer: 2,
    explanation: "The <br> tag inserts a single line break. It is an empty tag, meaning that it has no end tag."
  },
  {
    id: 4,
    question: "Which HTML element defines the title of a document, shown in the browser's title bar or page's tab?",
    options: ["<meta>", "<title>", "<h1>", "<head>"],
    correctAnswer: 1,
    explanation: "The <title> element is a required tag in all HTML documents and it defines the title of the document."
  },
  {
    id: 5,
    question: "What is the correct HTML for creating a hyperlink?",
    options: ["<a href='http://...'>Link</a>", "<link>http://...</link>", "<a>http://...</a>", "<hyperlink>http://...</hyperlink>"],
    correctAnswer: 0,
    explanation: "The <a> tag defines a hyperlink. The 'href' attribute specifies the URL of the page the link goes to."
  },
  {
    id: 6,
    question: "Which attribute is used to open a hyperlink in a new tab?",
    options: ["target='_new'", "target='_blank'", "rel='noopener'", "window='new'"],
    correctAnswer: 1,
    explanation: "The target='_blank' attribute on an <a> tag tells the browser to open the link in a new tab or window."
  },
  {
    id: 7,
    question: "Which of these elements are all <table> elements?",
    options: ["<table><head><tfoot>", "<thead><body><tr>", "<table><tr><td>", "<table><tr><tt>"],
    correctAnswer: 2,
    explanation: "A standard HTML table is structured with the <table> element, containing <tr> (table row) and <td> (table data/cell) elements."
  },
  {
    id: 8,
    question: "Which HTML element is used for the largest heading?",
    options: ["<h6>", "<h1>", "<heading>", "<head>"],
    correctAnswer: 1,
    explanation: "HTML headings are defined with the <h1> to <h6> tags. <h1> defines the most important heading. <h6> defines the least important heading."
  },
  {
    id: 9,
    question: "How do you create an ordered list (a list with numbers)?",
    options: ["<ul>", "<ol>", "<dl>", "<list>"],
    correctAnswer: 1,
    explanation: "An ordered list starts with the <ol> tag. Each list item starts with the <li> tag."
  },
  {
    id: 10,
    question: "How do you create an unordered list (a list with bullets)?",
    options: ["<ul>", "<ol>", "<li>", "<list>"],
    correctAnswer: 0,
    explanation: "An unordered list starts with the <ul> tag. Each list item starts with the <li> tag."
  },
  {
    id: 11,
    question: "What is the correct HTML for making a checkbox?",
    options: ["<input type='checkbox'>", "<checkbox>", "<input type='check'>", "<check>"],
    correctAnswer: 0,
    explanation: "The <input type='checkbox'> defines a checkbox. Checkboxes let a user select ZERO or MORE options of a limited number of choices."
  },
  {
    id: 12,
    question: "What is the correct HTML for making a text input field?",
    options: ["<textfield>", "<input type='text'>", "<textinput>", "<input type='textfield'>"],
    correctAnswer: 1,
    explanation: "<input type='text'> defines a one-line text input field."
  },
  {
    id: 13,
    question: "Which HTML element is used to define an image?",
    options: ["<image>", "<img>", "<pic>", "<picture>"],
    correctAnswer: 1,
    explanation: "The <img> tag is used to embed an image in an HTML page. It is an empty tag and has no closing tag."
  },
  {
    id: 14,
    question: "Which attribute specifies an alternate text for an image, if the image cannot be displayed?",
    options: ["title", "src", "longdesc", "alt"],
    correctAnswer: 3,
    explanation: "The required 'alt' attribute for the <img> tag specifies an alternate text for an image if the user for some reason cannot view it."
  },
  {
    id: 15,
    question: "Which doctype is correct for HTML5?",
    options: ["<!DOCTYPE html>", "<!DOCTYPE HTML5>", "<!DOCTYPE HTML PUBLIC '-//W3C//DTD HTML 5.0//EN'>", "<!DOCTYPE HTML>"],
    correctAnswer: 0,
    explanation: "All HTML documents must start with a <!DOCTYPE> declaration. For HTML5, the declaration is simple: <!DOCTYPE html>."
  },
  {
    id: 16,
    question: "Which HTML element is a container for metadata (data about data)?",
    options: ["<body>", "<meta>", "<head>", "<title>"],
    correctAnswer: 2,
    explanation: "The <head> element is a container for metadata and is placed between the <html> tag and the <body> tag."
  },
  {
    id: 17,
    question: "What is the purpose of the <nav> element?",
    options: ["It defines a new section of the document.", "It defines the main content of a document.", "It defines a set of navigation links.", "It defines a footer for a document."],
    correctAnswer: 2,
    explanation: "The <nav> tag defines a set of navigation links. It is intended for large blocks of navigational links."
  },
  {
    id: 18,
    question: "Which HTML element should be used for the main content of a document?",
    options: ["<content>", "<main>", "<section>", "<article>"],
    correctAnswer: 1,
    explanation: "The <main> tag specifies the main content of a document. There must be only one <main> element in a document."
  },
  {
    id: 19,
    question: "Which HTML element is used to specify a footer for a document or section?",
    options: ["<bottom>", "<footer>", "<end>", "<section>"],
    correctAnswer: 1,
    explanation: "The <footer> element defines a footer for a document or section, typically containing authorship information, copyright data, or contact info."
  },
  {
    id: 20,
    question: "What is the correct HTML for adding a comment?",
    options: ["<!-- This is a comment -->", "// This is a comment", "' This is a comment", "<-- This is a comment -->"],
    correctAnswer: 0,
    explanation: "You can add comments to your HTML source by using the following syntax: <!-- Write your comments here -->"
  },
  {
    id: 21,
    question: "What is a 'block-level' element?",
    options: ["An element that takes up the full width available.", "An element that only takes up as much width as necessary.", "An element that is used to format text.", "An element that must be inside a <p> tag."],
    correctAnswer: 0,
    explanation: "A block-level element always starts on a new line and takes up the full width available (stretches out to the left and right as far as it can)."
  },
  {
    id: 22,
    question: "What is an 'inline' element?",
    options: ["An element that always starts on a new line.", "An element that does not start on a new line and only takes up as much width as necessary.", "An element that is hidden by default.", "An element used for scripting."],
    correctAnswer: 1,
    explanation: "An inline element does not start on a new line and it only takes up as much width as necessary."
  },
  {
    id: 23,
    question: "Which HTML element represents self-contained content, like a forum post, a magazine article, or a blog entry?",
    options: ["<section>", "<article>", "<aside>", "<details>"],
    correctAnswer: 1,
    explanation: "The <article> element specifies independent, self-contained content."
  },
  {
    id: 24,
    question: "Which HTML element defines a section in a document?",
    options: ["<section>", "<article>", "<div>", "<group>"],
    correctAnswer: 0,
    explanation: "The <section> tag defines a section in a document, such as chapters, headers, footers, or any other sections of the document."
  },
  {
    id: 25,
    question: "What is the purpose of the 'lang' attribute in the <html> tag?",
    options: ["To specify the scripting language.", "To specify the character encoding.", "To specify the language of the document.", "To specify the country the content is for."],
    correctAnswer: 2,
    explanation: "The 'lang' attribute specifies the language of the element's content, which helps search engines and browsers."
  },
  {
    id: 26,
    question: "Which HTML element is used to embed a video player?",
    options: ["<media>", "<video>", "<movie>", "<embed>"],
    correctAnswer: 1,
    explanation: "The <video> tag is used to embed video content in a document, such as a movie clip or other video streams."
  },
  {
    id: 27,
    question: "What does the <aside> element represent?",
    options: ["The main content of the page.", "A piece of content that is tangentially related to the content around it.", "A set of navigation links.", "A header for a section."],
    correctAnswer: 1,
    explanation: "The <aside> element represents a portion of a document whose content is only indirectly related to the document's main content."
  },
  {
    id: 28,
    question: "What is the correct HTML for creating a dropdown list?",
    options: ["<input type='dropdown'>", "<list>", "<select>", "<dropdown>"],
    correctAnswer: 2,
    explanation: "The <select> element is used to create a drop-down list. The <option> tags inside the <select> element define the available options in the list."
  },
  {
    id: 29,
    question: "Which attribute is used to provide an advisory text about an element or its contents?",
    options: ["tooltip", "title", "alt", "info"],
    correctAnswer: 1,
    explanation: "The 'title' attribute specifies extra information about an element. The information is most often shown as a tooltip text when the mouse moves over the element."
  },
  {
    id: 30,
    question: "Which of the following is NOT a semantic HTML5 element?",
    options: ["<article>", "<footer>", "<div>", "<section>"],
    correctAnswer: 2,
    explanation: "<div> is a generic container for flow content. It has no effect on the content or layout until styled. In contrast, <article>, <footer>, and <section> are semantic elements that describe their meaning to the browser and developer."
  }
];
